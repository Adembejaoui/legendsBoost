// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any -- route/mocks plumbing */
/**
 * Affiliates (2026-12-29): balance rules, then the whole flow against an
 * in-memory PostgreSQL with every migration: referral by link and code,
 * commission on completion, repeat orders, refunds, payouts and the ledger.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

const h = vi.hoisted(() => ({ getSessionUser: vi.fn(), offers: [] as any[], checkouts: [] as any[], stripe: null as any }));

vi.mock("@/lib/prisma", async () => ({ default: await (await import("../support/pg-test-db")).getTestPrisma() }));
vi.mock("@/lib/auth/guards", () => ({ getSessionUser: h.getSessionUser }));
vi.mock("@/lib/notifications/service", () => ({ createNotificationsForEvent: vi.fn(async () => {}), createNotification: vi.fn(async () => {}) }));
vi.mock("@/lib/realtime/broadcast", () => ({ revokeOrderAccess: vi.fn(), broadcastToOrder: vi.fn(), broadcastToUser: vi.fn(), broadcastEvent: vi.fn() }));
vi.mock("@/lib/catalog/game-services", async (orig) => ({
  ...(await orig<typeof import("@/lib/catalog/game-services")>()),
  getGameServiceOffer: (g: string, s: string) => h.offers.find((o) => o.gameSlug === g && o.serviceSlug === s),
}));
vi.mock("@/lib/config/checkout-options", () => ({
  getCheckoutConfig: (g: string, s: string) => h.checkouts.find((c) => c.gameSlug === g && c.serviceSlug === s),
}));
vi.mock("@/lib/stripe/server", async (orig) => {
  const actual = await orig<typeof import("@/lib/stripe/server")>();
  return { ...actual, getStripe: () => h.stripe.client };
});

import { closeTestDb, getTestPrisma, uid } from "../support/pg-test-db";
import { createFakeStripe, stripeEvent, WEBHOOK_SECRET } from "../support/fake-stripe";
import { claimAndStart, configurePrice, deliver, rankCheckout, rankOffer, seedUser, sessionFor, setConfig, startCheckout } from "../support/payment-fixtures";
import { completeAssignment } from "@/lib/assignments/service";
import { requestRefund } from "@/lib/finance/refunds";
import { createOrderForCustomer } from "@/lib/orders/order-creation.service";
import { orderRequestSchema } from "@/lib/pricing/order-input";
import { AFFILIATE_RULES_VERSION } from "@/lib/affiliates/rules";
import { acceptAffiliateRules, affiliateOverview, createAffiliate, earnAffiliateOnCompletion, recordAffiliatePayout, recordClick, setAffiliateActive, voidAffiliatePayout } from "@/lib/affiliates/service";
import { affiliateBalance, normalizeRef, sameInbox, type AffiliateEntryLike } from "@/lib/affiliates/state";

let prisma: Awaited<ReturnType<typeof getTestPrisma>>;
let admin: { id: string };
const DAY = 86_400_000;
const later = (days: number) => new Date(Date.now() + days * DAY);

const newAffiliate = async (extra: Record<string, unknown> = {}) => {
  const slug = uid("aff").toLowerCase();
  const email = (extra.email as string | undefined) ?? `${slug}@partner.test`;
  const a = await createAffiliate(admin.id, { name: "Nova", slug, ...extra, email });
  await acceptAffiliateRules(a.userId, AFFILIATE_RULES_VERSION);
  return { email, ...a };
};

/** Gold IV -> Gold I: 100.00 EUR list price (45/55). */
async function order(customerId: string, extra: Record<string, unknown> = {}) {
  const request = orderRequestSchema.parse({
    gameSlug: "league-of-legends",
    serviceSlug: "rank-boost",
    configuration: { currentRank: { tierId: "gold", divisionId: "iv" }, targetRank: { tierId: "gold", divisionId: "i" } },
    selectedOptions: [],
    riskAccepted: true,
    ...extra,
  });
  return (await createOrderForCustomer(customerId, request, uid("idem-key-affiliate"))).order;
}
async function pay(customerId: string, orderId: string) {
  const { paymentId } = await startCheckout(customerId, orderId);
  expect((await deliver(stripeEvent("checkout.session.completed", await sessionFor(paymentId)))).status).toBe(200);
}
async function complete(orderId: string) {
  const booster = await seedUser("BOOSTER");
  const { assignment } = await claimAndStart(orderId, booster.id);
  await completeAssignment(assignment.id, booster.id, "BOOSTER");
}
async function paidAndDone(customerId: string, extra: Record<string, unknown> = {}) {
  const o = await order(customerId, extra);
  await pay(customerId, o.id);
  await complete(o.id);
  return o;
}
const referral = (orderId: string) => prisma.affiliateReferral.findUnique({ where: { orderId } });
const earned = (orderId: string) => prisma.affiliateEntry.findUnique({ where: { idempotencyKey: `affiliate:earn:${orderId}` } });
const account = async (name: string, where: Record<string, unknown>) =>
  (await prisma.financialTransaction.aggregate({ _sum: { amount: true }, where: { account: name as any, ...where } }))._sum.amount ?? 0;
const balance = async (affiliateId: string, now = new Date()) => affiliateBalance(await prisma.affiliateEntry.findMany({ where: { affiliateId } }), now);
const refund = (orderId: string, amount: number) => requestRefund(admin.id, { orderId, amount, reason: "test refund", idempotencyKey: uid("refund-key-affiliate") });

beforeAll(async () => {
  process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;
  process.env.APP_URL = "https://app.test";
  prisma = await getTestPrisma();
  h.offers.push(rankOffer);
  h.checkouts.push(rankCheckout);
  admin = await seedUser("ADMIN");
  await configurePrice(admin.id, 2500, 2500);
  await setConfig("claim_now_discount_bps", 0);
  await setConfig("volume_discount_tiers", []);
}, 60_000);
afterAll(closeTestDb);
beforeEach(() => {
  h.stripe = createFakeStripe();
  h.getSessionUser.mockResolvedValue(admin);
});

describe("rules without a database", () => {
  const now = new Date("2026-06-01T00:00:00Z");
  const at = (d: number) => new Date(now.getTime() + d * DAY);
  const e = (kind: AffiliateEntryLike["kind"], amount: number, orderId: string | null = null, availableAt: Date | null = null): AffiliateEntryLike => ({ kind, amount, orderId, availableAt });

  it("a refund on a locked order lowers the locked part, not what can be paid", () => {
    const b = affiliateBalance([e("EARN", 1000, "a", at(-1)), e("EARN", 800, "b", at(5)), e("REVERSE", -300, "b")], now);
    expect(b).toEqual({ pending: 500, available: 1000, debt: 0, paid: 0, earned: 1500 });
  });
  it("a refund after a payout is a debt", () => {
    const b = affiliateBalance([e("EARN", 1000, "a", at(-1)), e("PAYOUT", -1000), e("REVERSE", -400, "a")], now);
    expect(b).toMatchObject({ available: 0, debt: 400, paid: 1000, earned: 600 });
  });
  it("recognises the same inbox and cleans link names", () => {
    expect(sameInbox("No.va+x@gmail.com", "nova@googlemail.com")).toBe(true);
    expect(sameInbox("no.va@site.com", "nova@site.com")).toBe(false);
    expect(normalizeRef(" Nova ")).toBe("nova");
    expect(normalizeRef("a b<script>")).toBeNull();
  });
});

describe("referral", () => {
  it("a link is saved on the order; an unknown, malformed or paused one is ignored", async () => {
    const a = await newAffiliate();
    const c = await seedUser("CUSTOMER");
    expect(await referral((await order(c.id, { ref: a.slug.toUpperCase() })).id)).toMatchObject({ affiliateId: a.id, source: "LINK" });
    expect(await referral((await order(c.id, { ref: "nobody" })).id)).toBeNull();
    expect(await referral((await order(c.id, { ref: { bad: 1 } })).id)).toBeNull();
    await setAffiliateActive(admin.id, a.id, false);
    expect(await referral((await order(c.id, { ref: a.slug })).id)).toBeNull();
  });

  it("the code wins over the link, and a paused affiliate's code stops working", async () => {
    const link = await newAffiliate();
    const code = uid("NOVA").toUpperCase();
    const coded = await newAffiliate({ code, codePercent: 10 });
    const c = await seedUser("CUSTOMER");
    const o = await order(c.id, { ref: link.slug, couponCode: code });
    expect(o.pricingSnapshot?.discountAmount).toBe(1000);
    expect(await referral(o.id)).toMatchObject({ affiliateId: coded.id, source: "CODE" });
    await setAffiliateActive(admin.id, coded.id, false);
    await expect(order((await seedUser("CUSTOMER")).id, { couponCode: code })).rejects.toThrow(/no longer active/);
  });

  it("a code still counts when the automatic discount is bigger", async () => {
    await setConfig("volume_discount_tiers", [{ minAmount: 0, bps: 1500 }]);
    // A rate for USD thresholds; the price itself stays in EUR.
    const { getFxRates } = await import("@/lib/currency/rates");
    const hasRates = (await getFxRates()) !== null;
    try {
      const code = uid("BIG").toUpperCase();
      const a = await newAffiliate({ code, codePercent: 10 });
      const o = await order((await seedUser("CUSTOMER")).id, { couponCode: code });
      if (hasRates) expect(o.pricingSnapshot?.couponId).toBeNull();
      expect(await referral(o.id)).toMatchObject({ affiliateId: a.id, source: "CODE" });
    } finally {
      await setConfig("volume_discount_tiers", []);
    }
  });

  it("affiliates cannot refer themselves", async () => {
    const c = await seedUser("CUSTOMER");
    const a = await newAffiliate({ email: `${c.id}+me@t.test` });
    expect(await referral((await order(c.id, { ref: a.slug })).id)).toBeNull();
  });

  it("counts visits of active affiliates only", async () => {
    const a = await newAffiliate();
    expect(await recordClick(a.slug)).toBe(true);
    expect(await recordClick(a.slug)).toBe(true);
    expect(await recordClick("nobody")).toBe(false);
    expect((await affiliateOverview()).affiliates.find((x) => x.id === a.id)?.clicks30d).toBe(2);
  });
});

describe("commission", () => {
  it("10% of a new customer's first order, only once completed, locked 14 days, then 5% on the next", async () => {
    const a = await newAffiliate();
    const c = await seedUser("CUSTOMER");
    const o1 = await order(c.id, { ref: a.slug });
    await pay(c.id, o1.id);
    expect(await earned(o1.id)).toBeNull();
    await complete(o1.id);
    expect(await earned(o1.id)).toMatchObject({ amount: 1000, rateBps: 1000, baseAmount: 10_000, currency: "EUR" });
    expect(await balance(a.id)).toMatchObject({ pending: 1000, available: 0 });
    expect(await balance(a.id, later(15))).toMatchObject({ pending: 0, available: 1000 });

    // Ledger: 45.00 fee - 5.00 cashback - 10.00 affiliate; everything still adds up.
    expect(await account("AFFILIATE_PAYABLE", { orderId: o1.id })).toBe(1000);
    expect(await account("PLATFORM_REVENUE", { orderId: o1.id })).toBe(3000);

    // Running it again never pays twice.
    expect(await prisma.$transaction((tx) => earnAffiliateOnCompletion(tx, o1.id))).toBeNull();

    // No link needed any more, and another affiliate's link does not take the customer over.
    const other = await newAffiliate();
    const o2 = await paidAndDone(c.id, { ref: other.slug });
    expect(await earned(o2.id)).toMatchObject({ affiliateId: a.id, amount: 500, rateBps: 500 });
  });

  it("stops after the repeat window", async () => {
    const a = await newAffiliate();
    const c = await seedUser("CUSTOMER");
    const o1 = await paidAndDone(c.id, { ref: a.slug });
    await prisma.order.update({ where: { id: o1.id }, data: { paymentVerifiedAt: later(-366) } });
    expect(await earned((await paidAndDone(c.id)).id)).toBeNull();
  });

  it("nothing for customers who had already bought", async () => {
    const c = await seedUser("CUSTOMER");
    await paidAndDone(c.id);
    const a = await newAffiliate();
    expect(await earned((await paidAndDone(c.id, { ref: a.slug })).id)).toBeNull();
  });

  it("never more than the platform keeps", async () => {
    // Code -40.00: the customer pays 60.00, the booster 55.00, cashback 3.00 -> 2.00 left.
    const code = uid("DEEP").toUpperCase();
    const a = await newAffiliate({ code, codePercent: 40, firstPercent: 50 });
    const o = await paidAndDone((await seedUser("CUSTOMER")).id, { couponCode: code });
    expect(await earned(o.id)).toMatchObject({ affiliateId: a.id, amount: 200 });
    expect(await account("PLATFORM_REVENUE", { orderId: o.id })).toBe(0);
  });
});

describe("refunds", () => {
  it("partial then full refund takes back exactly the commission", async () => {
    const a = await newAffiliate();
    const o = await paidAndDone((await seedUser("CUSTOMER")).id, { ref: a.slug });
    await refund(o.id, 3333);
    expect((await balance(a.id)).earned).toBe(1000 - 333);
    await refund(o.id, 6667);
    expect((await balance(a.id)).earned).toBe(0);
    expect(await account("AFFILIATE_PAYABLE", { orderId: o.id })).toBe(0);
    // Cashback is reversed per refund, rounded down: a cent may stay with the customer.
    expect((await account("PLATFORM_REVENUE", { orderId: o.id })) + (await account("CUSTOMER_CREDIT", { orderId: o.id }))).toBe(0);
  });

  it("a refund before completion lowers the base; a later one is proportional to it", async () => {
    const a = await newAffiliate();
    const c = await seedUser("CUSTOMER");
    const o = await order(c.id, { ref: a.slug });
    await pay(c.id, o.id);
    await refund(o.id, 4000);
    await complete(o.id);
    expect(await earned(o.id)).toMatchObject({ baseAmount: 6000, amount: 600 });
    await refund(o.id, 3000);
    expect((await balance(a.id)).earned).toBe(300);
    await refund(o.id, 3000);
    expect((await balance(a.id)).earned).toBe(0);
  });
});

describe("payouts", () => {
  const paid = (amount: number, reference = uid("PP")) => ({ currency: "EUR", amount, method: "PAYPAL", reference });

  it("pays the unlocked balance once, above the minimum; cancelling gives it back", async () => {
    const a = await newAffiliate({ firstPercent: 30 });
    const o1 = await paidAndDone((await seedUser("CUSTOMER")).id, { ref: a.slug });
    await expect(recordAffiliatePayout(admin.id, a.id, paid(3000), later(1))).rejects.toThrow(/available balance is now €0.00/);
    await expect(recordAffiliatePayout(admin.id, a.id, paid(3000), later(15))).rejects.toThrow(/smallest payout is €50.00/);
    await paidAndDone((await seedUser("CUSTOMER")).id, { ref: a.slug });
    await expect(recordAffiliatePayout(admin.id, a.id, paid(5999), later(15))).rejects.toThrow(/available balance is now €60.00/);

    const input = paid(6000);
    const payout = await recordAffiliatePayout(admin.id, a.id, input, later(15));
    await expect(recordAffiliatePayout(admin.id, a.id, input, later(15))).rejects.toThrow(/€0.00/);
    expect(await balance(a.id, later(15))).toMatchObject({ available: 0, paid: 6000 });
    expect(await account("AFFILIATE_PAYOUTS", { payoutId: payout.id })).toBe(6000);
    expect(await account("AFFILIATE_PAYABLE", { payoutId: payout.id })).toBe(-6000);

    // Refund after the payout: a debt, taken from what comes next.
    await refund(o1.id, 10_000);
    expect(await balance(a.id, later(15))).toMatchObject({ available: 0, debt: 3000 });

    await voidAffiliatePayout(admin.id, payout.id, { reason: "came back" });
    await expect(voidAffiliatePayout(admin.id, payout.id, { reason: "came back" })).rejects.toThrow(/already cancelled/);
    expect(await balance(a.id, later(15))).toMatchObject({ available: 3000, paid: 0, debt: 0 });
    expect(await account("AFFILIATE_PAYOUTS", { payoutId: payout.id })).toBe(0);
  }, 60_000);
});

describe("admin", () => {
  it("refuses a taken link name, email or code", async () => {
    const code = uid("DUP").toUpperCase();
    const a = await newAffiliate({ code, codePercent: 10 });
    await expect(newAffiliate({ slug: a.slug })).rejects.toThrow(/taken/);
    await expect(newAffiliate({ email: a.email.toUpperCase() })).rejects.toThrow(/already an affiliate/);
    await expect(newAffiliate({ code, codePercent: 5 })).rejects.toThrow(/already exists/);
    await expect(newAffiliate({ code: "NOPERCENT" })).rejects.toThrow(/discount/);
  });

  it("the API is for admins only", async () => {
    const { POST } = await import("@/app/api/admin/finance/affiliates/route");
    const call = () => POST(new Request("http://t", { method: "POST", body: JSON.stringify({ name: "X1", email: `${uid("x")}@t.test`, slug: uid("x") }) }));
    h.getSessionUser.mockResolvedValue(await seedUser("CUSTOMER"));
    expect((await call()).status).toBe(403);
    h.getSessionUser.mockResolvedValue(null);
    expect((await call()).status).toBe(401);
    h.getSessionUser.mockResolvedValue(admin);
    expect((await call()).status).toBe(201);
  });

  it("the money history cannot be edited", async () => {
    await expect(prisma.$transaction((tx) => tx.affiliateEntry.updateMany({ data: { amount: 1 } }))).rejects.toThrow();
  });
});
