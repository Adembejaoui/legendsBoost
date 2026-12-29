// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any -- route/mocks plumbing */
/**
 * Affiliate program rules (2026-12-29): changing rates, accepting the rules,
 * suspicious orders, emails and the "Become an affiliate" form.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

const h = vi.hoisted(() => ({ getSessionUser: vi.fn(), sendEmail: vi.fn(), notify: vi.fn(), offers: [] as any[], checkouts: [] as any[], stripe: null as any }));

vi.mock("@/lib/prisma", async () => ({ default: await (await import("../support/pg-test-db")).getTestPrisma() }));
vi.mock("@/lib/auth/guards", () => ({ getSessionUser: h.getSessionUser }));
vi.mock("@/lib/dashboard/get-dashboard-context", () => ({ getDashboardContext: async () => ({ user: await h.getSessionUser() }) }));
vi.mock("@/lib/notifications/service", () => ({ createNotificationsForEvent: vi.fn(async () => {}), createNotification: h.notify }));
vi.mock("@/lib/email/send", async (orig) => ({ ...(await orig<typeof import("@/lib/email/send")>()), sendEmail: h.sendEmail, emailConfigured: () => true }));
vi.mock("@/lib/realtime/broadcast", () => ({ revokeOrderAccess: vi.fn(), broadcastToOrder: vi.fn(), broadcastToUser: vi.fn(), broadcastEvent: vi.fn() }));
vi.mock("next/navigation", async (orig) => ({ ...(await orig<any>()), redirect: (to: string) => { throw new Error(`redirect ${to}`); } }));
vi.mock("@/lib/catalog/game-services", async (orig) => ({
  ...(await orig<typeof import("@/lib/catalog/game-services")>()),
  getGameServiceOffer: (g: string, s: string) => h.offers.find((o) => o.gameSlug === g && o.serviceSlug === s),
}));
vi.mock("@/lib/config/checkout-options", () => ({
  getCheckoutConfig: (g: string, s: string) => h.checkouts.find((c) => c.gameSlug === g && c.serviceSlug === s),
}));
vi.mock("@/lib/stripe/server", async (orig) => ({ ...(await orig<typeof import("@/lib/stripe/server")>()), getStripe: () => h.stripe.client }));

import { closeTestDb, getTestPrisma, uid } from "../support/pg-test-db";
import { createFakeStripe, stripeEvent, WEBHOOK_SECRET } from "../support/fake-stripe";
import { claimAndStart, configurePrice, deliver, rankCheckout, rankOffer, seedUser, sessionFor, setConfig, startCheckout } from "../support/payment-fixtures";
import { adminQueueCounts } from "@/lib/admin/hub";
import { acceptApplication, applicationSchema, applyAsAffiliate, pendingApplications, refuseApplication } from "@/lib/affiliates/applications";
import { AFFILIATE_RULES_VERSION } from "@/lib/affiliates/rules";
import { acceptAffiliateRules, createAffiliate, recordAffiliatePayout, setAffiliateRates, setCommissionEmails, voidAffiliatePayout } from "@/lib/affiliates/service";
import { affiliateBalance } from "@/lib/affiliates/state";
import { checkAffiliateOrder, decideAffiliateWarning, openAffiliateWarnings } from "@/lib/affiliates/warnings";
import { completeAssignment } from "@/lib/assignments/service";
import { requestRefund } from "@/lib/finance/refunds";
import { NOTIFICATION_MESSAGES } from "@/lib/notifications/types";
import { createOrderForCustomer } from "@/lib/orders/order-creation.service";
import { dispatchOutbox } from "@/lib/payments/outbox";
import { orderRequestSchema } from "@/lib/pricing/order-input";

let prisma: Awaited<ReturnType<typeof getTestPrisma>>;
let admin: { id: string };
const DAY = 86_400_000;
const later = (days: number) => new Date(Date.now() + days * DAY);

async function affiliate(extra: Record<string, unknown> = {}, accept = true) {
  const slug = uid("aff").toLowerCase();
  const a = await createAffiliate(admin.id, { name: "Nova", slug, email: `${slug}@partner.test`, ...extra });
  if (accept) await acceptAffiliateRules(a.userId, AFFILIATE_RULES_VERSION);
  return a;
}
async function buy(customerId: string, ref?: string, card: string | null = null) {
  h.stripe.state.card = card;
  const request = orderRequestSchema.parse({
    gameSlug: "league-of-legends",
    serviceSlug: "rank-boost",
    configuration: { currentRank: { tierId: "gold", divisionId: "iv" }, targetRank: { tierId: "gold", divisionId: "i" } },
    selectedOptions: [],
    riskAccepted: true,
    ref,
  });
  const { order } = await createOrderForCustomer(customerId, request, uid("idem-key-program"));
  const { paymentId } = await startCheckout(customerId, order.id);
  expect((await deliver(stripeEvent("checkout.session.completed", await sessionFor(paymentId)))).status).toBe(200);
  await drain();
  return order;
}
async function complete(orderId: string) {
  const booster = await seedUser("BOOSTER");
  const { assignment } = await claimAndStart(orderId, booster.id);
  await completeAssignment(assignment.id, booster.id, "BOOSTER");
  await drain();
}
/** Side effects queue up side effects: run until nothing is due. */
async function drain() {
  for (let i = 0; i < 10; i++) if ((await dispatchOutbox({ limit: 100 })).done === 0) return;
}
const balance = async (affiliateId: string, now = new Date()) => affiliateBalance(await prisma.affiliateEntry.findMany({ where: { affiliateId } }), now);
const warnings = (affiliateId: string) => prisma.affiliateWarning.findMany({ where: { affiliateId }, orderBy: { kind: "asc" } });
const mails = (to: string) => h.sendEmail.mock.calls.map((c) => c[0]).filter((m) => m.to === to);
const told = (userId: string, type: string) => h.notify.mock.calls.filter((c) => c[0] === userId && c[1] === type);
const json = (method: string, body?: unknown, ip = uid("ip")) => new Request("http://t", { method, headers: { "x-real-ip": ip }, body: body === undefined ? undefined : JSON.stringify(body) });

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
  vi.clearAllMocks();
  h.stripe = createFakeStripe();
  h.sendEmail.mockResolvedValue({ sent: true });
  h.notify.mockResolvedValue(undefined);
  h.getSessionUser.mockResolvedValue({ ...admin, role: "ADMIN" });
});

describe("changing the commission", () => {
  it("counts for orders completed from then on, is logged, and the affiliate is told", async () => {
    const a = await affiliate();
    const [c1, c2] = [await seedUser("CUSTOMER"), await seedUser("CUSTOMER")];
    await complete((await buy(c1.id, a.slug)).id);
    const second = await buy(c2.id, a.slug);
    await setAffiliateRates(admin.id, a.id, { firstPercent: 20, repeatPercent: 0 });
    await complete(second.id);
    expect((await prisma.affiliateEntry.findMany({ where: { affiliateId: a.id }, orderBy: { createdAt: "asc" } })).map((e) => e.amount)).toEqual([1000, 2000]);
    expect(await prisma.financialAuditLog.count({ where: { entityId: a.id, action: "AFFILIATE_RATES_CHANGED" } })).toBe(1);
    expect(told(a.userId, "AFFILIATE_RATES")).toHaveLength(1);
    expect(NOTIFICATION_MESSAGES.AFFILIATE_RATES({ first: 20, repeat: 0 })).toContain("20% on first orders and 0%");

    // Same numbers again: nothing to log or tell.
    await setAffiliateRates(admin.id, a.id, { firstPercent: 20, repeatPercent: 0 });
    expect(await prisma.financialAuditLog.count({ where: { entityId: a.id, action: "AFFILIATE_RATES_CHANGED" } })).toBe(1);
    await expect(setAffiliateRates(admin.id, a.id, { firstPercent: 51, repeatPercent: 0 })).rejects.toThrow();
  });
});

describe("accepting the rules", () => {
  it("the dashboard opens and payouts work only after it", async () => {
    const { requireAffiliate } = await import("@/lib/affiliates/dashboard");
    const a = await affiliate({}, false);
    h.getSessionUser.mockResolvedValue({ id: a.userId, email: null, role: "AFFILIATE" });
    await expect(requireAffiliate()).rejects.toThrow("redirect /dashboard/affiliate/rules");
    expect((await requireAffiliate({ beforeRules: true })).affiliate.id).toBe(a.id);
    await expect(recordAffiliatePayout(admin.id, a.id, { currency: "EUR", amount: 5000, method: "BANK", reference: "r-1" })).rejects.toThrow(/not accepted/);

    const { PATCH } = await import("@/app/api/affiliates/me/route");
    expect((await PATCH(json("PATCH", { acceptRules: "2020-01-01" }))).status).toBe(409);
    expect((await PATCH(json("PATCH", { firstRateBps: 5000 }))).status).toBe(400);
    expect((await PATCH(json("PATCH", { acceptRules: AFFILIATE_RULES_VERSION }))).status).toBe(200);
    expect((await requireAffiliate()).affiliate.rulesAcceptedAt).toBeInstanceOf(Date);

    h.getSessionUser.mockResolvedValue({ id: a.userId, email: null, role: "CUSTOMER" });
    expect((await PATCH(json("PATCH", { commissionEmails: false }))).status).toBe(403);
  });
});

describe("suspicious orders", () => {
  it("the same card on two customers is one warning, for admins only", async () => {
    const a = await affiliate();
    const [c1, c2, c3] = [await seedUser("CUSTOMER"), await seedUser("CUSTOMER"), await seedUser("CUSTOMER")];
    const card = uid("card");
    const first = await buy(c1.id, a.slug, card);
    await buy(c1.id, a.slug, card); // same customer, same card: normal
    await buy(c3.id, a.slug, uid("other"));
    expect(await warnings(a.id)).toEqual([]);
    const o = await buy(c2.id, a.slug, card);
    expect(await warnings(a.id)).toMatchObject([{ kind: "SAME_CARD", customerId: c2.id, orderId: o.id, status: "OPEN" }]);
    expect(await prisma.payment.count({ where: { orderId: first.id, cardFingerprint: card } })).toBe(1);
    await complete(o.id); // checked again: still one
    expect(await warnings(a.id)).toHaveLength(1);
    expect(told(admin.id, "AFFILIATE_WARNING")).toHaveLength(1);
    expect(told(a.userId, "AFFILIATE_WARNING")).toEqual([]);
    expect((await balance(a.id)).pending).toBe(1000); // a warning blocks nothing
  });

  it("no warning without an affiliate, or when the card is unknown", async () => {
    const a = await affiliate();
    const [c1, c2, c3, c4] = [await seedUser("CUSTOMER"), await seedUser("CUSTOMER"), await seedUser("CUSTOMER"), await seedUser("CUSTOMER")];
    const card = uid("card");
    const plain = await buy(c1.id, undefined, card);
    const plain2 = await buy(c2.id, undefined, card);
    expect(await checkAffiliateOrder(plain2.id)).toBe(0);
    await buy(c3.id, a.slug);
    await buy(c4.id, a.slug);
    expect(await warnings(a.id)).toEqual([]);
    expect(await prisma.affiliateWarning.count({ where: { orderId: { in: [plain.id, plain2.id] } } })).toBe(0);
  });

  it("the same game account and the same inbox are signs too", async () => {
    const a = await affiliate();
    const name = uid("n").toLowerCase().replace(/[^a-z0-9]/g, "");
    const mk = (email: string) => prisma.user.create({ data: { email, role: "CUSTOMER", emailVerified: new Date() } });
    const [c1, c2] = [await mk(`${name}@gmail.com`), await mk(`${name}+2@gmail.com`)];
    const [o1, o2] = [await buy(c1.id, a.slug), await buy(c2.id, a.slug)];
    expect((await warnings(a.id)).map((w) => w.kind)).toEqual(["SAME_INBOX"]);
    for (const [orderId, gameName] of [[o1.id, name], [o2.id, name.toUpperCase()]])
      await prisma.orderRiotAccount.upsert({ where: { orderId }, create: { orderId, gameName, tagLine: "EUW" }, update: { gameName, tagLine: "EUW" } });
    expect(await checkAffiliateOrder(o2.id)).toBe(1);
    expect((await warnings(a.id)).map((w) => w.kind).sort()).toEqual(["SAME_GAME_ACCOUNT", "SAME_INBOX"]);
  });

  it("refusing takes back the commission once, and later orders of that customer earn nothing", async () => {
    const a = await affiliate();
    const [c1, c2] = [await seedUser("CUSTOMER"), await seedUser("CUSTOMER")];
    const card = uid("card");
    await complete((await buy(c1.id, a.slug, card)).id);
    const bad = await buy(c2.id, a.slug, card);
    await complete(bad.id);
    const [w] = await warnings(a.id);
    expect((await openAffiliateWarnings()).some((x) => x.id === w.id)).toBe(true);

    await decideAffiliateWarning(admin.id, w.id, true);
    expect(await balance(a.id)).toMatchObject({ pending: 1000, earned: 1000, debt: 0 });
    await expect(decideAffiliateWarning(admin.id, w.id, true)).rejects.toThrow(/already decided/);
    expect(told(a.userId, "AFFILIATE_REFUSED")).toHaveLength(1);
    const payable = await prisma.financialTransaction.aggregate({ _sum: { amount: true }, where: { orderId: bad.id, account: "AFFILIATE_PAYABLE" } });
    expect(payable._sum.amount).toBe(0);

    await complete((await buy(c2.id, a.slug, card)).id);
    expect(await balance(a.id)).toMatchObject({ earned: 1000 });
    // A refund afterwards has nothing left to take back.
    await requestRefund(admin.id, { orderId: bad.id, amount: 5000, reason: "test refund", idempotencyKey: uid("refund-key-program") });
    expect(await balance(a.id)).toMatchObject({ earned: 1000, debt: 0 });
  });

  it("refused before the order is completed: it never earns. 'Looks fine' keeps everything and is not asked again", async () => {
    const a = await affiliate();
    const [c1, c2, c3] = [await seedUser("CUSTOMER"), await seedUser("CUSTOMER"), await seedUser("CUSTOMER")];
    const card = uid("card");
    await buy(c1.id, a.slug, card);
    const o2 = await buy(c2.id, a.slug, card);
    const o3 = await buy(c3.id, a.slug, card);
    const all = await warnings(a.id);
    await decideAffiliateWarning(admin.id, all.find((w) => w.customerId === c2.id)!.id, true);
    await decideAffiliateWarning(admin.id, all.find((w) => w.customerId === c3.id)!.id, false);
    await complete(o2.id);
    await complete(o3.id);
    expect(await prisma.affiliateEntry.findMany({ where: { affiliateId: a.id } })).toMatchObject([{ orderId: o3.id, amount: 1000 }]);
    expect((await warnings(a.id)).map((w) => w.status).sort()).toEqual(["OK", "REJECTED"]);
  });
});

describe("emails", () => {
  it("commission (can be turned off), payout and cancelled payout, once each", async () => {
    const a = await affiliate();
    const { email } = await prisma.user.findUniqueOrThrow({ where: { id: a.userId } });
    h.sendEmail.mockClear();
    await complete((await buy((await seedUser("CUSTOMER")).id, a.slug)).id);
    expect(mails(email).map((m) => m.subject)).toEqual([expect.stringMatching(/^You earned .*10/)]);
    await setCommissionEmails(a.userId, false);
    for (let i = 0; i < 5; i++) await complete((await buy((await seedUser("CUSTOMER")).id, a.slug)).id);
    expect(mails(email)).toHaveLength(1);

    const { available } = await balance(a.id, later(15));
    expect(available).toBe(6000);
    const payout = await recordAffiliatePayout(admin.id, a.id, { currency: "EUR", amount: available, method: "BANK", reference: uid("ref") }, later(15));
    await voidAffiliatePayout(admin.id, payout.id, { reason: "wrong account" });
    expect(mails(email).slice(1).map((m) => m.subject)).toEqual([expect.stringContaining("We sent you"), expect.stringContaining("was cancelled")]);
  }, 30_000);

  it("a mail service failure is retried and does not undo the commission", async () => {
    const a = await affiliate();
    const o = await buy((await seedUser("CUSTOMER")).id, a.slug);
    h.sendEmail.mockResolvedValue({ sent: false });
    await complete(o.id);
    expect((await balance(a.id)).pending).toBe(1000);
    expect(await prisma.outboxEvent.findUniqueOrThrow({ where: { dedupeKey: `affiliate:earn:${o.id}:email` } })).toMatchObject({ status: "PENDING" });
  });
});

describe("become an affiliate", () => {
  const form = (extra: Record<string, unknown> = {}) => ({ name: "Luna", email: `${uid("apply").toLowerCase()}@site.test`, channel: "twitch.tv/luna", message: "I stream League every evening.", website: "", ...extra });
  const find = async (email: string) => (await pendingApplications()).find((x) => x.email === email);

  it("the form is saved once, tells admins, and gives no role", async () => {
    const { POST } = await import("@/app/api/affiliates/apply/route");
    const f = form();
    h.getSessionUser.mockResolvedValue(null);
    expect((await POST(json("POST", f))).status).toBe(200);
    expect((await POST(json("POST", { ...f, email: f.email.toUpperCase() }))).status).toBe(200); // same answer
    expect(await prisma.affiliateApplication.findMany({ where: { email: f.email } })).toMatchObject([{ channel: "https://twitch.tv/luna", status: "PENDING" }]);
    expect(await prisma.user.count({ where: { email: f.email } })).toBe(0);
    expect(told(admin.id, "AFFILIATE_APPLICATION")).toHaveLength(1);
    expect((await adminQueueCounts()).affiliateApplications).toBeGreaterThan(0);
  });

  it("refuses bad input, bots and floods", async () => {
    for (const channel of ["javascript:alert(1)", "data:text/html,x", "notalink", "https://user@site.test", ""]) expect(applicationSchema.safeParse(form({ channel })).success, channel).toBe(false);
    expect(applicationSchema.safeParse(form({ role: "AFFILIATE" })).success).toBe(false);
    const bot = form({ website: "http://spam" });
    await applyAsAffiliate(bot);
    expect(await find(bot.email)).toBeUndefined();
    const { POST } = await import("@/app/api/affiliates/apply/route");
    const ip = uid("ip");
    const answers = [];
    for (let i = 0; i < 4; i++) answers.push((await POST(json("POST", form(), ip))).status);
    expect(answers).toEqual([200, 200, 200, 429]);
    await setConfig("affiliate_enabled", false);
    await expect(applyAsAffiliate(form())).rejects.toThrow(/closed/);
    await setConfig("affiliate_enabled", true);
  });

  it("only an admin decides: accept invites them, refuse sends a short email", async () => {
    const [yes, no] = [form(), form()];
    await applyAsAffiliate(yes);
    await applyAsAffiliate(no);
    const [y, n] = [(await find(yes.email))!, (await find(no.email))!];
    const { POST, DELETE } = await import("@/app/api/admin/finance/affiliates/applications/[applicationId]/route");
    const { POST: decide } = await import("@/app/api/admin/finance/affiliates/warnings/[warningId]/route");
    const { PUT: rates } = await import("@/app/api/admin/finance/affiliates/[affiliateId]/route");
    const ctx = (applicationId: string) => ({ params: Promise.resolve({ applicationId }) });
    const body = { name: "Luna", email: yes.email, slug: uid("luna").toLowerCase() };
    for (const role of ["AFFILIATE", "CUSTOMER", "BOOSTER"]) {
      h.getSessionUser.mockResolvedValue({ id: "someone", email: null, role });
      const answers = await Promise.all([
        POST(json("POST", body), ctx(y.id)),
        DELETE(json("DELETE"), ctx(n.id)),
        decide(json("POST", { refuse: false }), { params: Promise.resolve({ warningId: "x" }) }),
        rates(json("PUT", { firstPercent: 50, repeatPercent: 50 }), { params: Promise.resolve({ affiliateId: "x" }) }),
      ]);
      expect(answers.map((r) => r.status), role).toEqual([403, 403, 403, 403]);
    }
    h.getSessionUser.mockResolvedValue({ ...admin, role: "ADMIN" });
    h.sendEmail.mockClear();
    expect((await POST(json("POST", body), ctx(y.id))).status).toBe(201);
    expect((await prisma.user.findUniqueOrThrow({ where: { email: yes.email } })).role).toBe("AFFILIATE");
    expect(mails(yes.email)).toHaveLength(1);
    await expect(acceptApplication(admin.id, y.id, { ...body, slug: "again" })).rejects.toThrow(/already decided/);
    expect((await DELETE(json("DELETE"), ctx(n.id))).status).toBe(200);
    expect(mails(no.email)).toHaveLength(1);
    await expect(refuseApplication(admin.id, n.id)).rejects.toThrow(/already decided/);
    await applyAsAffiliate(no); // they may try again
    expect(await find(no.email)).toBeDefined();
  });
});
