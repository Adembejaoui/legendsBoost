// Server-only module.
/**
 * Affiliates (2026-12-29).
 *
 *   Refer    at order creation the affiliate is saved on the order, from the
 *            discount code typed (even when the automatic discount was bigger
 *            and replaced it) or else from the link the visitor came through.
 *   Earn     when an order is completed: `firstRateBps` of the money paid on a
 *            NEW customer's first order, then `repeatRateBps` on their later
 *            orders for `affiliate_repeat_days`. Customers who had already
 *            bought before being referred earn nothing. Never more than what
 *            the platform keeps on that order, so never from the booster share.
 *   Lock     commission can be paid `affiliate_hold_days` after completion.
 *   Refund   refunds and lost disputes take commission back in proportion,
 *            also after a payout (the next commission pays the debt).
 *   Pay      an admin sends the money by hand and records it here.
 *
 * Accounts: only an admin creates affiliates (createAffiliate): it makes the
 * sign-in account with the role AFFILIATE and emails an invitation. Their own
 * pages read lib/affiliates/dashboard.ts.
 *
 * Every change is a new row in the append-only `affiliateEntry` table (unique
 * idempotency key) plus balanced ledger postings.
 */
import { z } from "zod";
import prisma from "@/lib/prisma";
import type { Prisma } from "@/app/generated/prisma/client";
import { audit } from "@/lib/audit";
import { issueToken } from "@/lib/auth/email-tokens";
import { getConfig, getConfigIn } from "@/lib/config";
import { conversionFactor, getFxRates } from "@/lib/currency/rates";
import { appUrl, sendEmail } from "@/lib/email/send";
import { dispatchOutbox, enqueueOutbox } from "@/lib/payments/outbox";
import { cumulativeShare, formatMoney, normalizeCurrency } from "@/lib/money";
import { postLedger, type LedgerAccountName, type LedgerTransactionType } from "@/lib/finance/ledger";
import { writeAudit } from "@/lib/finance/audit";
import { getPayoutMethodStatus } from "@/lib/finance/payout-methods";
import { normalizeCouponCode } from "@/lib/pricing/coupons";
import { AFFILIATE_RULES_VERSION } from "./rules";
import { affiliateBalance, normalizeRef, sameInbox, type AffiliateEntryLike } from "./state";

type Tx = Prisma.TransactionClient;
const DAY = 86_400_000;

export class AffiliateError extends Error {
  constructor(message: string, public readonly status = 409) {
    super(message);
    this.name = "AffiliateError";
  }
}

/** Serialises the money changes of one affiliate (released at commit or rollback). */
export async function lockAffiliate(tx: Tx, affiliateId: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`affiliate:${affiliateId}`}, 0))`;
}

/** Moves `amount` from one account to the other. */
async function move(
  tx: Tx,
  p: {
    type: LedgerTransactionType; from: LedgerAccountName; to: LedgerAccountName; amount: number; currency: string; key: string; description: string;
    orderId?: string | null; refundId?: string | null; payoutId?: string | null; createdById?: string | null;
  }
) {
  const { from, to, amount, key, ...rest } = p;
  await postLedger(tx, [
    { ...rest, account: from, amount: -amount, idempotencyKey: `${key}:from` },
    { ...rest, account: to, amount, idempotencyKey: `${key}:to` },
  ]);
}

/* ------------------------------------------------------------------ */
/* Referral (link visit, order creation)                               */
/* ------------------------------------------------------------------ */

/** Count one link visit. False when the name is not an active affiliate. */
export async function recordClick(rawRef: unknown, now = new Date()): Promise<boolean> {
  const slug = normalizeRef(rawRef);
  if (!slug || !(await getConfig("affiliate_enabled"))) return false;
  const affiliate = await prisma.affiliate.findUnique({ where: { slug }, select: { id: true, status: true } });
  if (!affiliate || affiliate.status !== "ACTIVE") return false;
  const day = new Date(now.toISOString().slice(0, 10));
  await prisma.affiliateClickDay.upsert({
    where: { affiliateId_day: { affiliateId: affiliate.id, day } },
    create: { affiliateId: affiliate.id, day, clicks: 1 },
    update: { clicks: { increment: 1 } },
  });
  return true;
}

/**
 * In the order-creation transaction: remember who sent the customer. An
 * unknown, paused or own affiliate is ignored; it never blocks the order.
 */
export async function attributeOrder(tx: Tx, p: { orderId: string; customerId: string; ref?: string | null; couponId?: string | null }) {
  const slug = normalizeRef(p.ref);
  if (!slug && !p.couponId) return;
  if (!(await getConfigIn(tx, "affiliate_enabled"))) return;
  const select = { id: true, status: true, user: { select: { email: true } } } as const;
  const byCode = p.couponId ? await tx.affiliate.findUnique({ where: { couponId: p.couponId }, select }) : null;
  const affiliate = byCode ?? (slug ? await tx.affiliate.findUnique({ where: { slug }, select }) : null);
  if (!affiliate || affiliate.status !== "ACTIVE") return;
  const customer = await tx.user.findUnique({ where: { id: p.customerId }, select: { email: true } });
  if (!customer || sameInbox(customer.email, affiliate.user.email)) return;
  await tx.affiliateReferral.create({ data: { orderId: p.orderId, affiliateId: affiliate.id, source: byCode ? "CODE" : "LINK" } });
}

/* ------------------------------------------------------------------ */
/* Earn (order completed)                                              */
/* ------------------------------------------------------------------ */

/** In the completion transaction, after cashback: commission once per order. */
export async function earnAffiliateOnCompletion(tx: Tx, orderId: string, now = new Date()) {
  const order = await tx.order.findUnique({
    where: { id: orderId },
    select: {
      userId: true,
      paymentVerifiedAt: true,
      paidPaymentId: true,
      boosterPayoutAmount: true,
      pricingSnapshot: { select: { totalAmount: true, currency: true, commissionBaseAmount: true, boosterShareAmount: true } },
      user: { select: { email: true } },
    },
  });
  if (!order?.paymentVerifiedAt || !order.paidPaymentId || !order.pricingSnapshot) return null;

  // The customer belongs to whoever referred their first paid order.
  const first = await tx.order.findFirst({
    where: { userId: order.userId, paymentVerifiedAt: { not: null }, status: { not: "CANCELLED" } },
    orderBy: [{ paymentVerifiedAt: "asc" }, { id: "asc" }],
    select: { id: true, paymentVerifiedAt: true, affiliateReferral: { select: { voidedAt: true, affiliate: { include: { user: { select: { email: true } } } } } } },
  });
  const affiliate = first?.affiliateReferral?.affiliate;
  if (!first || !affiliate || first.affiliateReferral?.voidedAt || sameInbox(order.user.email, affiliate.user.email)) return null;
  const isFirst = first.id === orderId;
  if (!isFirst) {
    if (affiliate.status !== "ACTIVE" || !(await getConfigIn(tx, "affiliate_enabled"))) return null;
    const until = first.paymentVerifiedAt!.getTime() + (await getConfigIn(tx, "affiliate_repeat_days")) * DAY;
    if (order.paymentVerifiedAt.getTime() > until) return null;
  }
  const rateBps = isFirst ? affiliate.firstRateBps : affiliate.repeatRateBps;

  await lockAffiliate(tx, affiliate.id);
  const key = `affiliate:earn:${orderId}`;
  if (await tx.affiliateEntry.findUnique({ where: { idempotencyKey: key }, select: { id: true } })) return null;
  // Read again under the lock: an admin may just have refused this customer.
  const referral = await tx.affiliateReferral.findUnique({ where: { orderId: first.id }, select: { voidedAt: true } });
  if (referral?.voidedAt) return null;

  // Money kept from the customer, and what the platform keeps of it.
  const snap = order.pricingSnapshot;
  const [refunds, disputes, cashback] = await Promise.all([
    tx.refund.aggregate({ _sum: { amount: true }, where: { paymentId: order.paidPaymentId, status: "SUCCEEDED" } }),
    tx.dispute.aggregate({ _sum: { amount: true }, where: { paymentId: order.paidPaymentId, status: "LOST", lossPostedAt: { not: null } } }),
    tx.cashbackEntry.aggregate({ _sum: { amount: true }, where: { orderId, kind: { in: ["EARN", "REVERSE"] } } }),
  ]);
  const returned = (refunds._sum.amount ?? 0) + (disputes._sum.amount ?? 0);
  const paid = snap.totalAmount - returned;
  if (paid <= 0) return null;
  const share = order.boosterPayoutAmount ?? snap.boosterShareAmount;
  const booster = share - cumulativeShare(share, returned, snap.commissionBaseAmount);
  const platformKeeps = paid - booster - (cashback._sum.amount ?? 0);
  const amount = Math.min(Math.floor((paid * rateBps) / 10_000), platformKeeps);
  if (amount <= 0) return null;

  const availableAt = new Date(now.getTime() + (await getConfigIn(tx, "affiliate_hold_days")) * DAY);
  const entry = await tx.affiliateEntry.create({
    data: { affiliateId: affiliate.id, currency: snap.currency, kind: "EARN", amount, orderId, rateBps, baseAmount: paid, availableAt, idempotencyKey: key },
  });
  await move(tx, {
    type: "AFFILIATE_COMMISSION", from: "PLATFORM_REVENUE", to: "AFFILIATE_PAYABLE", amount, currency: snap.currency, key, orderId,
    description: `Affiliate ${affiliate.slug}: ${rateBps / 100}%`,
  });
  // No order id on the notification: it would link to an order they cannot open.
  await enqueueOutbox(tx, [
    {
      type: "NOTIFY",
      dedupeKey: key,
      payload: {
        notification: "AFFILIATE_COMMISSION", recipients: [affiliate.userId], orderId: null, actorId: "system",
        metadata: { amount: formatMoney(amount, snap.currency), availableOn: availableAt.toISOString().slice(0, 10) },
      },
    },
    { type: "EMAIL_AFFILIATE", dedupeKey: `${key}:email`, payload: { kind: "COMMISSION", entryId: entry.id } },
    { type: "AFFILIATE_CHECK", dedupeKey: `${key}:check`, payload: { orderId } },
  ]);
  return { affiliateId: affiliate.id, amount, currency: snap.currency };
}

/* ------------------------------------------------------------------ */
/* Refunds and lost disputes                                           */
/* ------------------------------------------------------------------ */

/**
 * In the refund / dispute reversal transaction. `before` = customer money
 * already returned before this one, `paidTotal` = what the order was paid.
 */
export async function affiliateOnReversal(
  tx: Tx,
  p: { orderId: string; amount: number; before: number; paidTotal: number; keyPrefix: string; refundId?: string | null }
) {
  if (p.amount <= 0) return;
  const earn = await tx.affiliateEntry.findUnique({ where: { idempotencyKey: `affiliate:earn:${p.orderId}` } });
  if (!earn?.baseAmount) return;
  await lockAffiliate(tx, earn.affiliateId);
  const key = `${p.keyPrefix}:affiliate_reverse`;
  if (await tx.affiliateEntry.findUnique({ where: { idempotencyKey: key }, select: { id: true } })) return;

  // Money returned since the commission was computed, of the money it was computed on.
  const since = Math.max(0, p.before - (p.paidTotal - earn.baseAmount)) + p.amount;
  const reversed = await tx.affiliateEntry.aggregate({ _sum: { amount: true }, where: { orderId: p.orderId, kind: "REVERSE" } });
  const already = -(reversed._sum.amount ?? 0);
  const take = Math.min(earn.amount, cumulativeShare(earn.amount, since, earn.baseAmount)) - already;
  if (take <= 0) return;
  await takeBackCommission(tx, { ...earn, orderId: p.orderId }, { amount: take, key, refundId: p.refundId, description: "Affiliate commission taken back after a refund or dispute" });
}

/** One REVERSE entry with its ledger postings. The caller holds the affiliate's lock. */
export async function takeBackCommission(
  tx: Tx,
  earn: { affiliateId: string; currency: string; orderId: string },
  p: { amount: number; key: string; description: string; refundId?: string | null; createdById?: string }
) {
  const { affiliateId, currency, orderId } = earn;
  await tx.affiliateEntry.create({
    data: { affiliateId, currency, kind: "REVERSE", amount: -p.amount, orderId, refundId: p.refundId ?? null, idempotencyKey: p.key },
  });
  await move(tx, {
    type: "AFFILIATE_COMMISSION_REVERSED", from: "AFFILIATE_PAYABLE", to: "PLATFORM_REVENUE", amount: p.amount, currency, key: p.key,
    orderId, refundId: p.refundId, createdById: p.createdById, description: p.description,
  });
}

/* ------------------------------------------------------------------ */
/* Admin                                                               */
/* ------------------------------------------------------------------ */

const codeField = z.string().trim().regex(/^[A-Za-z0-9_-]{3,32}$/, "Code: 3 to 32 letters, numbers, - or _");
/** Discount the code gives customers. */
const codePercentField = z.number().min(1).max(50);
const ratePercent = z.number().min(0).max(50);
export const affiliateInputSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email().max(254),
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9_-]{3,32}$/, "Link name: 3 to 32 letters, numbers, - or _"),
    code: codeField.optional(),
    codePercent: codePercentField.optional(),
    firstPercent: ratePercent.optional(),
    repeatPercent: ratePercent.optional(),
    note: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine((i) => !i.code || i.codePercent !== undefined, "Set the discount the code gives.");

function parse<T>(schema: z.ZodType<T>, raw: unknown): T {
  const r = schema.safeParse(raw);
  if (!r.success) throw new AffiliateError(r.error.issues[0]?.message ?? "Invalid input", 400);
  return r.data;
}

async function createCode(tx: Tx, p: { code: string; percent: number; name: string; adminId: string; active?: boolean }) {
  const code = normalizeCouponCode(p.code);
  if (await tx.coupon.findUnique({ where: { code }, select: { id: true } })) throw new AffiliateError(`The code ${code} already exists.`);
  return tx.coupon.create({
    data: { code, type: "PERCENT", percentBps: Math.round(p.percent * 100), note: `Affiliate ${p.name}`, createdById: p.adminId, active: p.active ?? true },
  });
}

/**
 * The sign-in account of a new affiliate: a new one, or an existing customer
 * account that never ordered (an affiliate account cannot open orders).
 */
async function affiliateUser(tx: Tx, email: string, name: string): Promise<string> {
  const found = await tx.user.findUnique({
    where: { email },
    select: { id: true, name: true, role: true, emailVerified: true, boosterProfile: { select: { id: true } }, _count: { select: { orders: true } } },
  });
  if (!found) return (await tx.user.create({ data: { email, name, role: "AFFILIATE" }, select: { id: true } })).id;
  if (found.role === "AFFILIATE") throw new AffiliateError("There is already an affiliate with this email.");
  if ((found.role ?? "CUSTOMER") !== "CUSTOMER" || found.boosterProfile) throw new AffiliateError("This email belongs to a booster or admin account. Use another email.");
  if (found._count.orders > 0) throw new AffiliateError("This email has orders as a customer. Use another email, so they keep access to their orders.");
  await tx.user.update({
    where: { id: found.id },
    data: {
      role: "AFFILIATE",
      name: found.name ?? name,
      // Sign in again, with the new role.
      sessionVersion: { increment: 1 },
      // Anyone can register an address that is not theirs: an unconfirmed
      // password never opens the affiliate account, only the invitation does.
      ...(found.emailVerified ? {} : { passwordHash: null }),
    },
  });
  return found.id;
}

export async function createAffiliate(adminId: string, raw: unknown) {
  const i = parse(affiliateInputSchema, raw);
  const [firstDefault, repeatDefault] = await Promise.all([getConfig("affiliate_first_rate_bps"), getConfig("affiliate_repeat_rate_bps")]);
  let affiliate;
  try {
    affiliate = await prisma.$transaction(async (tx) => {
      if (await tx.affiliate.findUnique({ where: { slug: i.slug }, select: { id: true } })) throw new AffiliateError(`The link name ${i.slug} is taken.`);
      const coupon = i.code ? await createCode(tx, { code: i.code, percent: i.codePercent!, name: i.name, adminId }) : null;
      const affiliate = await tx.affiliate.create({
        data: {
          userId: await affiliateUser(tx, i.email, i.name),
          name: i.name,
          slug: i.slug,
          couponId: coupon?.id ?? null,
          firstRateBps: i.firstPercent === undefined ? firstDefault : Math.round(i.firstPercent * 100),
          repeatRateBps: i.repeatPercent === undefined ? repeatDefault : Math.round(i.repeatPercent * 100),
          note: i.note || null,
          createdById: adminId,
        },
      });
      await audit(
        {
          actorId: adminId, action: "AFFILIATE_CREATED", entityType: "affiliate", entityId: affiliate.id,
          metadata: { slug: i.slug, code: coupon?.code ?? null, firstRateBps: affiliate.firstRateBps, repeatRateBps: affiliate.repeatRateBps },
        },
        tx
      );
      return affiliate;
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw new AffiliateError("This link name, email or code is already used.");
    throw e;
  }
  return { ...affiliate, invited: await sendAffiliateInvite(affiliate.id) };
}

/** Email the affiliate how to get in: choose a password (link valid 7 days), or just sign in. False when it was not sent. */
export async function sendAffiliateInvite(affiliateId: string): Promise<boolean> {
  const affiliate = await prisma.affiliate.findUnique({
    where: { id: affiliateId },
    select: { name: true, slug: true, user: { select: { id: true, email: true, passwordHash: true, deletedAt: true, _count: { select: { accounts: true } } } } },
  });
  if (!affiliate || affiliate.user.deletedAt) throw new AffiliateError("Affiliate not found.", 404);
  const { user } = affiliate;
  const canSignIn = user.passwordHash !== null || user._count.accounts > 0;
  const { sent } = await sendEmail({
    to: user.email,
    subject: "Your LegendsBoost affiliate account",
    text: [
      `Hi ${affiliate.name}, you are now a LegendsBoost affiliate.`,
      `Your link: ${appUrl()}/?ref=${affiliate.slug}`,
      "Your dashboard shows your clicks, orders, commission and payouts. Add your payment details there so we can pay you.",
      canSignIn ? "Sign in with your usual LegendsBoost account." : "Choose a password to open it. The link works once and expires in 7 days.",
    ].join("\n\n"),
    action: canSignIn
      ? { label: "Open my dashboard", url: `${appUrl()}/login?callbackUrl=${encodeURIComponent("/dashboard/affiliate")}` }
      : { label: "Choose my password", url: `${appUrl()}/reset-password?token=${await issueToken("invite", user.id)}` },
  });
  return sent;
}

const codeSchema = z.object({ code: codeField, codePercent: codePercentField }).strict();

/** Give an affiliate a code, or replace it: the old one stops working. Orders already placed with it still count. */
export async function setAffiliateCode(adminId: string, affiliateId: string, raw: unknown) {
  const i = parse(codeSchema, raw);
  try {
    return await prisma.$transaction(async (tx) => {
      const affiliate = await tx.affiliate.findUnique({ where: { id: affiliateId }, include: { coupon: { select: { id: true, code: true } } } });
      if (!affiliate) throw new AffiliateError("Affiliate not found.", 404);
      const coupon = await createCode(tx, { code: i.code, percent: i.codePercent, name: affiliate.name, adminId, active: affiliate.status === "ACTIVE" });
      if (affiliate.coupon) await tx.coupon.update({ where: { id: affiliate.coupon.id }, data: { active: false } });
      await tx.affiliate.update({ where: { id: affiliateId }, data: { couponId: coupon.id } });
      await audit({ actorId: adminId, action: "AFFILIATE_CODE_SET", entityType: "affiliate", entityId: affiliateId, metadata: { from: affiliate.coupon?.code ?? null, to: coupon.code, percentBps: coupon.percentBps } }, tx);
      return coupon;
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw new AffiliateError("This code already exists.");
    throw e;
  }
}

const ratesSchema = z.object({ firstPercent: ratePercent, repeatPercent: ratePercent }).strict();

/** New commission rates, for orders completed from now on. The affiliate is told. */
export async function setAffiliateRates(adminId: string, affiliateId: string, raw: unknown) {
  const i = parse(ratesSchema, raw);
  const to = { firstRateBps: Math.round(i.firstPercent * 100), repeatRateBps: Math.round(i.repeatPercent * 100) };
  await prisma.$transaction(async (tx) => {
    await lockAffiliate(tx, affiliateId);
    const before = await tx.affiliate.findUnique({ where: { id: affiliateId }, select: { userId: true, firstRateBps: true, repeatRateBps: true } });
    if (!before) throw new AffiliateError("Affiliate not found.", 404);
    const { userId, ...from } = before;
    if (from.firstRateBps === to.firstRateBps && from.repeatRateBps === to.repeatRateBps) return;
    const { updatedAt } = await tx.affiliate.update({ where: { id: affiliateId }, data: to });
    await writeAudit(tx, { actorId: adminId, action: "AFFILIATE_RATES_CHANGED", entityType: "affiliate", entityId: affiliateId, details: { from, to } });
    await enqueueOutbox(tx, [
      {
        type: "NOTIFY",
        dedupeKey: `affiliate-rates:${affiliateId}:${updatedAt.getTime()}`,
        payload: { notification: "AFFILIATE_RATES", recipients: [userId], orderId: null, actorId: adminId, metadata: { first: i.firstPercent, repeat: i.repeatPercent } },
      },
    ]);
  });
  await dispatchOutbox();
}

/** The affiliate accepts the current rules (their dashboard opens after this). */
export async function acceptAffiliateRules(userId: string, version: unknown, now = new Date()) {
  if (version !== AFFILIATE_RULES_VERSION) throw new AffiliateError("The rules were just updated. Reload the page and read them again.");
  const affiliate = await prisma.affiliate.findUnique({ where: { userId }, select: { id: true, rulesVersion: true } });
  if (!affiliate) throw new AffiliateError("Affiliate not found.", 404);
  if (affiliate.rulesVersion === version) return;
  await prisma.$transaction(async (tx) => {
    await tx.affiliate.update({ where: { id: affiliate.id }, data: { rulesVersion: version, rulesAcceptedAt: now } });
    await audit({ actorId: userId, action: "AFFILIATE_RULES_ACCEPTED", entityType: "affiliate", entityId: affiliate.id, metadata: { version } }, tx);
  });
}

export async function setCommissionEmails(userId: string, on: boolean) {
  await prisma.affiliate.update({ where: { userId }, data: { commissionEmails: on } });
}

/** Pause or resume: a paused affiliate's link and code stop working; earned commission stays. */
export async function setAffiliateActive(adminId: string, affiliateId: string, active: boolean) {
  return prisma.$transaction(async (tx) => {
    const found = await tx.affiliate.findUnique({ where: { id: affiliateId }, select: { id: true } });
    if (!found) throw new AffiliateError("Affiliate not found.", 404);
    const affiliate = await tx.affiliate.update({ where: { id: affiliateId }, data: { status: active ? "ACTIVE" : "PAUSED" } });
    if (affiliate.couponId) await tx.coupon.update({ where: { id: affiliate.couponId }, data: { active } });
    await audit({ actorId: adminId, action: active ? "AFFILIATE_RESUMED" : "AFFILIATE_PAUSED", entityType: "affiliate", entityId: affiliateId }, tx);
    return affiliate;
  });
}

/** Smallest payout in `currency` (the setting is in euros). */
async function minPayout(currency: string, tx?: Tx): Promise<number> {
  const eur = await (tx ? getConfigIn(tx, "affiliate_min_payout_minor") : getConfig("affiliate_min_payout_minor"));
  if (currency === "EUR") return eur;
  return Math.round(eur * (conversionFactor("EUR", currency, await getFxRates()) ?? 1));
}

const payoutSchema = z
  .object({
    currency: z.string().length(3),
    /** The amount the admin saw and sent; refused when the balance has changed. */
    amount: z.number().int().positive(),
    method: z.enum(["PAYPAL", "BANK", "CRYPTO", "OTHER"]),
    reference: z.string().trim().min(3, "Enter the payment reference.").max(200),
  })
  .strict();

const SAVED_AS: Record<string, string> = { PAYPAL: "PAYPAL", BANK: "IBAN", CRYPTO: "CRYPTO" };

/** Record money already sent by hand: always the whole available balance of one currency. */
export async function recordAffiliatePayout(adminId: string, affiliateId: string, raw: unknown, now = new Date()) {
  const i = parse(payoutSchema, raw);
  const currency = normalizeCurrency(i.currency);
  const min = await minPayout(currency);
  const owner = await prisma.affiliate.findUnique({ where: { id: affiliateId }, select: { userId: true, rulesVersion: true } });
  if (!owner) throw new AffiliateError("Affiliate not found.", 404);
  if (owner.rulesVersion !== AFFILIATE_RULES_VERSION) throw new AffiliateError("This affiliate has not accepted the affiliate rules yet.");
  const saved = await prisma.boosterPayoutMethod.findUnique({ where: { boosterId: owner.userId }, select: { type: true, hint: true } });
  const methodHint = saved && saved.type === SAVED_AS[i.method] ? saved.hint : null;
  let payout;
  try {
    payout = await prisma.$transaction(async (tx) => {
      await lockAffiliate(tx, affiliateId);
      const entries = await tx.affiliateEntry.findMany({ where: { affiliateId, currency }, select: { kind: true, amount: true, orderId: true, availableAt: true } });
      const { available } = affiliateBalance(entries, now);
      if (available !== i.amount) throw new AffiliateError(`The available balance is now ${formatMoney(available, currency)}. Reload and check before recording.`);
      if (available < min) throw new AffiliateError(`The smallest payout is ${formatMoney(min, currency)}.`);
      const payout = await tx.affiliatePayout.create({
        data: { affiliateId, amount: available, currency, method: i.method, externalReference: i.reference, methodHint, paidById: adminId, paidAt: now },
      });
      const key = `affiliate:payout:${payout.id}`;
      await tx.affiliateEntry.create({ data: { affiliateId, currency, kind: "PAYOUT", amount: -available, payoutId: payout.id, idempotencyKey: key } });
      await move(tx, {
        type: "AFFILIATE_PAYOUT", from: "AFFILIATE_PAYABLE", to: "AFFILIATE_PAYOUTS", amount: available, currency, key,
        payoutId: payout.id, createdById: adminId, description: `Affiliate payout via ${i.method}`,
      });
      await writeAudit(tx, { actorId: adminId, action: "AFFILIATE_PAYOUT_RECORDED", entityType: "affiliatePayout", entityId: payout.id, details: { affiliateId, amount: available, currency, method: i.method } });
      await tellPayout(tx, owner.userId, adminId, payout, false);
      return payout;
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") throw new AffiliateError("A payout with this method and reference is already recorded.");
    throw e;
  }
  await dispatchOutbox();
  return payout;
}

async function tellPayout(tx: Tx, userId: string, adminId: string, p: { id: string; amount: number; currency: string; externalReference: string }, cancelled: boolean) {
  const metadata = { amount: formatMoney(p.amount, p.currency), reference: p.externalReference, cancelled };
  const key = `affiliate-payout:${p.id}:${cancelled ? "cancelled" : "sent"}`;
  await enqueueOutbox(tx, [
    { type: "NOTIFY", dedupeKey: key, payload: { notification: "AFFILIATE_PAYOUT", recipients: [userId], orderId: null, actorId: adminId, metadata } },
    { type: "EMAIL_AFFILIATE", dedupeKey: `${key}:email`, payload: { kind: cancelled ? "PAYOUT_CANCELLED" : "PAYOUT", payoutId: p.id } },
  ]);
}

/** The money did not arrive, or the payout was recorded by mistake: the balance comes back. */
export async function voidAffiliatePayout(adminId: string, payoutId: string, raw: unknown, now = new Date()) {
  const { reason } = parse(z.object({ reason: z.string().trim().min(3, "Give a reason.").max(300) }).strict(), raw);
  await prisma.$transaction(async (tx) => {
    const payout = await tx.affiliatePayout.findUnique({ where: { id: payoutId }, include: { affiliate: { select: { userId: true } } } });
    if (!payout) throw new AffiliateError("Payout not found.", 404);
    await lockAffiliate(tx, payout.affiliateId);
    const marked = await tx.affiliatePayout.updateMany({ where: { id: payoutId, voidedAt: null }, data: { voidedAt: now, voidedById: adminId, voidReason: reason } });
    if (marked.count === 0) throw new AffiliateError("This payout is already cancelled.");
    const { affiliateId, amount, currency } = payout;
    const key = `affiliate:payout:${payoutId}:void`;
    await tx.affiliateEntry.create({ data: { affiliateId, currency, kind: "PAYOUT_VOID", amount, payoutId, idempotencyKey: key } });
    await move(tx, {
      type: "AFFILIATE_PAYOUT_VOIDED", from: "AFFILIATE_PAYOUTS", to: "AFFILIATE_PAYABLE", amount, currency, key,
      payoutId, createdById: adminId, description: `Payout cancelled: ${reason}`,
    });
    await writeAudit(tx, { actorId: adminId, action: "AFFILIATE_PAYOUT_VOIDED", entityType: "affiliatePayout", entityId: payoutId, details: { affiliateId, amount, currency, reason } });
    await tellPayout(tx, payout.affiliate.userId, adminId, payout, true);
  });
  await dispatchOutbox();
}

/* ------------------------------------------------------------------ */
/* Account deletion                                                    */
/* ------------------------------------------------------------------ */

/** Commission still locked, or enough to be paid out. A rest below the smallest payout never blocks a deletion. */
export async function affiliateHasMoneyToPay(userId: string, tx?: Tx, now = new Date()): Promise<boolean> {
  const entries = await (tx ?? prisma).affiliateEntry.findMany({ where: { affiliate: { userId } }, select: { kind: true, amount: true, currency: true, orderId: true, availableAt: true } });
  for (const b of await balancesOf(entries.map((e) => ({ ...e, baseAmount: null })), now, tx)) if (b.pending > 0 || (b.available > 0 && b.available >= b.minPayout)) return true;
  return false;
}

/** Deleted account: the link and code stop working and the name goes; the money history stays. */
export async function anonymizeAffiliate(tx: Tx, userId: string) {
  const affiliate = await tx.affiliate.findUnique({ where: { userId }, select: { id: true, couponId: true } });
  if (!affiliate) return;
  await tx.affiliate.update({ where: { id: affiliate.id }, data: { status: "PAUSED", name: "Deleted affiliate", slug: `del-${affiliate.id}`.slice(0, 32), note: null } });
  if (affiliate.couponId) await tx.coupon.update({ where: { id: affiliate.couponId }, data: { active: false, note: null } });
  await tx.affiliateApplication.deleteMany({ where: { affiliateId: affiliate.id } });
}

/** Balance per currency, with the smallest payout. */
export async function balancesOf(entries: (AffiliateEntryLike & { currency: string; baseAmount: number | null })[], now: Date, tx?: Tx) {
  const currencies = [...new Set(entries.map((e) => e.currency))].sort();
  return Promise.all(
    currencies.map(async (currency) => {
      const own = entries.filter((e) => e.currency === currency);
      return {
        currency,
        ...affiliateBalance(own, now),
        sales: own.reduce((s, e) => s + (e.kind === "EARN" ? (e.baseAmount ?? 0) : 0), 0),
        minPayout: await minPayout(currency, tx),
      };
    })
  );
}

/** Everything the admin page shows. */
export async function affiliateOverview(now = new Date()) {
  const since = new Date(now.getTime() - 30 * DAY);
  const [affiliates, clicks, commissions, payouts] = await Promise.all([
    prisma.affiliate.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      include: {
        coupon: { select: { code: true, percentBps: true } },
        user: { select: { email: true, passwordHash: true, _count: { select: { accounts: true } } } },
        entries: { select: { kind: true, amount: true, currency: true, orderId: true, availableAt: true, baseAmount: true } },
        _count: { select: { referrals: { where: { voidedAt: null, order: { paymentVerifiedAt: { not: null } } } }, warnings: { where: { status: "OPEN" } } } },
      },
    }),
    prisma.affiliateClickDay.groupBy({ by: ["affiliateId"], where: { day: { gte: since } }, _sum: { clicks: true } }),
    prisma.affiliateEntry.findMany({
      where: { kind: { in: ["EARN", "REVERSE"] } },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { affiliate: { select: { name: true } } },
    }),
    prisma.affiliatePayout.findMany({ orderBy: { paidAt: "desc" }, take: 50, include: { affiliate: { select: { name: true } } } }),
  ]);
  const methods = new Map(
    await Promise.all(affiliates.map(async (a) => [a.id, await getPayoutMethodStatus(a.userId, now)] as const))
  );
  return {
    affiliates: await Promise.all(
      affiliates.map(async ({ entries, _count, user, ...a }) => ({
        ...a,
        email: user.email,
        /** They can sign in: the invitation was used (or they had an account). */
        joined: user.passwordHash !== null || user._count.accounts > 0,
        payoutMethod: methods.get(a.id) ?? null,
        clicks30d: clicks.find((c) => c.affiliateId === a.id)?._sum.clicks ?? 0,
        newCustomerOrders: _count.referrals,
        openWarnings: _count.warnings,
        acceptedRules: a.rulesVersion === AFFILIATE_RULES_VERSION,
        balances: await balancesOf(entries, now),
      }))
    ),
    commissions,
    payouts,
  };
}
