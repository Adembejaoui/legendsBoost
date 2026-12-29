// Server-only module.
/**
 * Suspicious referred orders (2026-12-29): signs that an affiliate buys
 * through a second account. A warning never blocks anything by itself (a
 * family can share a card): an admin says it is fine, or refuses the customer.
 *
 *   SAME_CARD          another customer paid with the same card
 *   SAME_GAME_ACCOUNT  another customer ordered for the same Riot account
 *   SAME_INBOX         another customer of this affiliate has the same inbox
 *                      (name+1@, dots in Gmail)
 *
 * Checked when the payment details arrive and again when the commission is
 * created. One warning per customer and kind, so a decision is not asked twice.
 */
import prisma from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { writeAudit } from "@/lib/finance/audit";
import { dispatchOutbox, enqueueOutbox } from "@/lib/payments/outbox";
import { AffiliateError, lockAffiliate, takeBackCommission } from "./service";
import { sameInbox } from "./state";

export async function checkAffiliateOrder(orderId: string): Promise<number> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: {
      userId: true,
      user: { select: { email: true } },
      paidPayment: { select: { cardFingerprint: true } },
      riotAccount: { select: { gameName: true, tagLine: true } },
      affiliateReferral: { select: { affiliateId: true, voidedAt: true, affiliate: { select: { name: true } } } },
      affiliateEntries: { where: { kind: "EARN" }, select: { affiliateId: true, affiliate: { select: { name: true } } } },
    },
  });
  const by = order?.affiliateEntries[0] ?? (order?.affiliateReferral?.voidedAt ? null : order?.affiliateReferral);
  if (!order || !by) return 0;
  const { affiliateId } = by;
  const others = { userId: { not: order.userId }, paymentVerifiedAt: { not: null } };
  const card = order.paidPayment?.cardFingerprint;
  const riot = order.riotAccount;
  const newest = { orderBy: { createdAt: "desc" as const }, select: { id: true } };
  const [sameCard, sameGame, referred] = await Promise.all([
    card ? prisma.order.findFirst({ where: { ...others, paidPayment: { cardFingerprint: card } }, ...newest }) : null,
    riot && riot.gameName !== "deleted"
      ? prisma.order.findFirst({
          where: { ...others, riotAccount: { gameName: { equals: riot.gameName, mode: "insensitive" }, tagLine: { equals: riot.tagLine, mode: "insensitive" } } },
          ...newest,
        })
      : null,
    prisma.order.findMany({ where: { ...others, affiliateReferral: { affiliateId } }, distinct: ["userId"], select: { id: true, user: { select: { email: true } } } }),
  ]);
  const found = [
    { kind: "SAME_CARD" as const, match: sameCard },
    { kind: "SAME_GAME_ACCOUNT" as const, match: sameGame },
    { kind: "SAME_INBOX" as const, match: referred.find((o) => sameInbox(o.user.email, order.user.email)) },
  ].flatMap(({ kind, match }) => (match ? [{ affiliateId, customerId: order.userId, orderId, kind, matchOrderId: match.id }] : []));
  if (found.length === 0) return 0;
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.affiliateWarning.createMany({ data: found, skipDuplicates: true });
    if (count > 0)
      await enqueueOutbox(tx, [
        {
          type: "NOTIFY",
          dedupeKey: `affiliate-warning:${orderId}:${found.map((f) => f.kind).join("+")}`,
          payload: { notification: "AFFILIATE_WARNING", recipients: "ADMINS", orderId, actorId: "system", metadata: { affiliate: by.affiliate.name } },
        },
      ]);
    return count;
  });
}

export function openAffiliateWarnings() {
  return prisma.affiliateWarning.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: "asc" },
    take: 100,
    include: {
      affiliate: { select: { name: true } },
      order: { select: { user: { select: { email: true } }, affiliateEntries: { where: { kind: { in: ["EARN", "REVERSE"] } }, select: { amount: true, currency: true } } } },
    },
  });
}

/**
 * An admin looked at a warning.
 *  - ok: nothing changes.
 *  - refuse: this customer does not count for the affiliate. All commission
 *    earned from them is taken back (a debt when it was already paid out) and
 *    their next orders earn nothing. The customer and their orders are untouched.
 */
export async function decideAffiliateWarning(adminId: string, warningId: string, refuse: boolean, now = new Date()) {
  await prisma.$transaction(async (tx) => {
    const w = await tx.affiliateWarning.findUnique({ where: { id: warningId }, include: { affiliate: { select: { userId: true } } } });
    if (!w) throw new AffiliateError("Warning not found.", 404);
    const { affiliateId, customerId } = w;
    await lockAffiliate(tx, affiliateId);
    const decided = await tx.affiliateWarning.updateMany({
      // Refusing the customer answers every open warning about them.
      where: refuse ? { affiliateId, customerId, status: "OPEN" } : { id: warningId, status: "OPEN" },
      data: { status: refuse ? "REJECTED" : "OK", decidedAt: now, decidedById: adminId },
    });
    if (decided.count === 0) throw new AffiliateError("Someone already decided this.");
    const taken = new Map<string, number>();
    if (refuse) {
      await tx.affiliateReferral.updateMany({ where: { affiliateId, voidedAt: null, order: { userId: customerId } }, data: { voidedAt: now } });
      const entries = await tx.affiliateEntry.findMany({ where: { affiliateId, orderId: { not: null }, order: { userId: customerId } }, select: { orderId: true, currency: true, amount: true } });
      const left = new Map<string, { currency: string; amount: number }>();
      for (const e of entries) left.set(e.orderId!, { currency: e.currency, amount: (left.get(e.orderId!)?.amount ?? 0) + e.amount });
      for (const [orderId, { currency, amount }] of left) {
        if (amount <= 0) continue;
        await takeBackCommission(tx, { affiliateId, currency, orderId }, { amount, key: `affiliate:refused:${orderId}`, createdById: adminId, description: "Affiliate commission refused by an admin" });
        taken.set(currency, (taken.get(currency) ?? 0) + amount);
      }
    }
    const amount = [...taken].map(([currency, sum]) => formatMoney(sum, currency)).join(", ");
    await writeAudit(tx, { actorId: adminId, action: refuse ? "AFFILIATE_CUSTOMER_REFUSED" : "AFFILIATE_WARNING_OK", entityType: "affiliateWarning", entityId: warningId, details: { affiliateId, customerId, kind: w.kind, amount } });
    if (amount)
      await enqueueOutbox(tx, [
        { type: "NOTIFY", dedupeKey: `affiliate-refused:${warningId}`, payload: { notification: "AFFILIATE_REFUSED", recipients: [w.affiliate.userId], orderId: null, actorId: adminId, metadata: { amount } } },
      ]);
  });
  await dispatchOutbox();
}
