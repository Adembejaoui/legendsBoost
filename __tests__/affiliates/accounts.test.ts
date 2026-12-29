// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any -- route/mocks plumbing */
/**
 * Affiliate accounts (2026-12-29): only an admin makes them and their codes,
 * the invitation, what the affiliate can see, payment details, deletion.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";

const h = vi.hoisted(() => ({ getSessionUser: vi.fn(), sendEmail: vi.fn(), notify: vi.fn() }));

vi.mock("@/lib/prisma", async () => ({ default: await (await import("../support/pg-test-db")).getTestPrisma() }));
vi.mock("@/lib/auth/guards", () => ({ getSessionUser: h.getSessionUser }));
vi.mock("@/lib/notifications/service", () => ({ createNotification: h.notify, createNotificationsForEvent: vi.fn(async () => {}) }));
vi.mock("@/lib/email/send", async (orig) => ({ ...(await orig<typeof import("@/lib/email/send")>()), sendEmail: h.sendEmail }));

import { closeTestDb, getTestPrisma, uid } from "../support/pg-test-db";
import { seedUser } from "../support/payment-fixtures";
import { decideAccountDeletion, requestAccountDeletion } from "@/lib/account/deletion";
import { affiliateActivity, affiliateCommissions, affiliatePayouts } from "@/lib/affiliates/dashboard";
import { AFFILIATE_RULES_VERSION } from "@/lib/affiliates/rules";
import { acceptAffiliateRules, affiliateOverview, createAffiliate, recordAffiliatePayout, sendAffiliateInvite, setAffiliateActive, setAffiliateCode } from "@/lib/affiliates/service";
import { resetPassword } from "@/lib/auth/email-tokens";
import { getNavigation } from "@/lib/dashboard/navigation";
import { getRoleHomePath } from "@/lib/dashboard/role-routing";
import { revealAffiliatePayoutMethod, setPayoutMethod } from "@/lib/finance/payout-methods";
import { NOTIFICATION_MESSAGES } from "@/lib/notifications/types";
import { getOrderTrackingDetails } from "@/lib/orders/tracking-service";
import { resolveWorkspaceAccess } from "@/lib/orders/workspace-access";

let prisma: Awaited<ReturnType<typeof getTestPrisma>>;
let admin: { id: string };
const DAY = 86_400_000;
const mail = () => `${uid("aff").toLowerCase()}@partner.test`;
const add = (extra: Record<string, unknown> = {}) => createAffiliate(admin.id, { name: "Nova", email: mail(), slug: uid("aff").toLowerCase(), ...extra });
const user = (id: string) => prisma.user.findUniqueOrThrow({ where: { id } });
const lastLink = () => h.sendEmail.mock.calls.at(-1)![0].action.url as string;

async function order(customerId: string) {
  return prisma.order.create({ data: { userId: customerId, gameSlug: "league-of-legends", serviceSlug: "rank-boost", configuration: {}, status: "COMPLETED", paymentVerifiedAt: new Date() } });
}
async function earn(affiliateId: string, amount: number, days = -1) {
  const o = await order((await seedUser("CUSTOMER")).id);
  await prisma.affiliateEntry.create({
    data: { affiliateId, currency: "EUR", kind: "EARN", amount, orderId: o.id, rateBps: 1000, baseAmount: amount * 10, availableAt: new Date(Date.now() + days * DAY), idempotencyKey: uid("earn") },
  });
  return o;
}

beforeAll(async () => {
  process.env.APP_URL = "https://app.test";
  process.env.ACCOUNT_CREDENTIALS_KEY = Buffer.alloc(32, 7).toString("base64");
  prisma = await getTestPrisma();
  admin = await seedUser("ADMIN");
}, 60_000);
afterAll(closeTestDb);
beforeEach(() => {
  vi.clearAllMocks();
  h.sendEmail.mockResolvedValue({ sent: true });
  h.notify.mockResolvedValue(undefined);
});

describe("creating the account", () => {
  it("a new email gets an affiliate account and a one-time link to choose a password", async () => {
    const a = await add();
    expect(a.invited).toBe(true);
    expect(await user(a.userId)).toMatchObject({ role: "AFFILIATE", passwordHash: null });
    const token = new URL(lastLink()).searchParams.get("token")!;
    expect((await affiliateOverview()).affiliates.find((x) => x.id === a.id)?.joined).toBe(false);
    await resetPassword(token, "a-good-password-1");
    expect((await user(a.userId)).passwordHash).toBeTruthy();
    expect((await affiliateOverview()).affiliates.find((x) => x.id === a.id)?.joined).toBe(true);
    await expect(resetPassword(token, "a-good-password-2")).rejects.toThrow(/no longer valid/);

    // Once they can sign in, "send again" is just a link to the login page.
    await sendAffiliateInvite(a.id);
    expect(lastLink()).toContain("/login?callbackUrl=");
  });

  it("a failed email does not lose the affiliate", async () => {
    h.sendEmail.mockResolvedValue({ sent: false });
    const a = await add();
    expect(a.invited).toBe(false);
    expect((await user(a.userId)).role).toBe("AFFILIATE");
  });

  it("a customer without orders is converted; an unconfirmed password stops working", async () => {
    const make = (emailVerified: Date | null) => prisma.user.create({ data: { email: mail(), role: "CUSTOMER", passwordHash: "x", emailVerified } });
    const squatter = await make(null);
    const real = await make(new Date());
    await add({ email: squatter.email });
    await add({ email: real.email });
    expect(await user(squatter.id)).toMatchObject({ role: "AFFILIATE", passwordHash: null, sessionVersion: 1 });
    expect(await user(real.id)).toMatchObject({ role: "AFFILIATE", passwordHash: "x", sessionVersion: 1 });
  });

  it("refuses customers with orders, boosters and admins, and leaves nothing behind", async () => {
    const buyer = await seedUser("CUSTOMER");
    await order(buyer.id);
    const slug = uid("aff").toLowerCase();
    const code = uid("CODE").toUpperCase();
    await expect(add({ email: (await user(buyer.id)).email, slug, code, codePercent: 10 })).rejects.toThrow(/has orders/);
    expect((await user(buyer.id)).role).toBe("CUSTOMER");
    expect(await prisma.coupon.findUnique({ where: { code } })).toBeNull();
    for (const role of ["BOOSTER", "ADMIN"] as const) {
      const u = await seedUser(role);
      await expect(add({ email: (await user(u.id)).email })).rejects.toThrow(/booster or admin/);
      expect((await user(u.id)).role).toBe(role);
    }
  });
});

describe("only admins", () => {
  it("every admin route refuses affiliates, customers and boosters", async () => {
    const a = await add();
    const base = "@/app/api/admin/finance/affiliates";
    const ctx = { params: Promise.resolve({ affiliateId: a.id }) };
    const req = (method: string, body: unknown) => new Request("http://t", { method, body: JSON.stringify(body) });
    const { POST: create } = await import("@/app/api/admin/finance/affiliates/route");
    const { PATCH: toggle } = await import("@/app/api/admin/finance/affiliates/[affiliateId]/route");
    const { PUT: code } = await import("@/app/api/admin/finance/affiliates/[affiliateId]/code/route");
    const { POST: invite } = await import("@/app/api/admin/finance/affiliates/[affiliateId]/invite/route");
    const { POST: method } = await import("@/app/api/admin/finance/affiliates/[affiliateId]/method/route");
    const { POST: payout } = await import("@/app/api/admin/finance/affiliates/[affiliateId]/payouts/route");
    const newCode = uid("MINE").toUpperCase();
    for (const role of ["AFFILIATE", "CUSTOMER", "BOOSTER"]) {
      h.getSessionUser.mockResolvedValue({ id: a.userId, email: null, role });
      const answers = await Promise.all([
        create(req("POST", { name: "Me", email: mail(), slug: "me-too" })),
        toggle(req("PATCH", { active: false }), ctx),
        code(req("PUT", { code: newCode, codePercent: 50 }), ctx),
        invite(req("POST", {}), ctx),
        method(req("POST", {}), ctx),
        payout(req("POST", { currency: "EUR", amount: 1, method: "BANK", reference: "abc" }), ctx),
      ]);
      expect(answers.map((r) => r.status), `${base} as ${role}`).toEqual([403, 403, 403, 403, 403, 403]);
    }
    expect(await prisma.coupon.findUnique({ where: { code: newCode } })).toBeNull();
    h.getSessionUser.mockResolvedValue({ ...admin, role: "ADMIN" });
    expect((await code(req("PUT", { code: newCode, codePercent: 10 }), ctx)).status).toBe(200);
  });

  it("a new code replaces the old one; a paused affiliate's new code stays off", async () => {
    const [one, two, three] = [uid("ONE"), uid("TWO"), uid("THREE")].map((c) => c.toUpperCase());
    const a = await add({ code: one, codePercent: 10 });
    await setAffiliateCode(admin.id, a.id, { code: two, codePercent: 15 });
    expect(await prisma.coupon.findUnique({ where: { code: one } })).toMatchObject({ active: false });
    expect(await prisma.coupon.findUnique({ where: { code: two } })).toMatchObject({ active: true, percentBps: 1500 });
    await expect(setAffiliateCode(admin.id, a.id, { code: one, codePercent: 10 })).rejects.toThrow(/already exists/);
    await setAffiliateActive(admin.id, a.id, false);
    await setAffiliateCode(admin.id, a.id, { code: three, codePercent: 10 });
    expect(await prisma.coupon.findUnique({ where: { code: three } })).toMatchObject({ active: false });
  });
});

describe("what an affiliate sees", () => {
  it("own pages only, and no customer's order", async () => {
    expect(getRoleHomePath("AFFILIATE")).toBe("/dashboard/affiliate");
    expect(getNavigation("AFFILIATE").every((n) => /^\/dashboard\/(affiliate|notifications)/.test(n.href))).toBe(true);
    const a = await add();
    const o = await earn(a.id, 1000);
    expect(await getOrderTrackingDetails(o.id, a.userId, "AFFILIATE")).toBeNull();
    expect(resolveWorkspaceAccess({ id: a.userId, role: "AFFILIATE" } as any, { ...o, assignments: [] } as any)).toBeNull();
  });

  it("only their own numbers, without anything that identifies the customer", async () => {
    const [a, b] = [await add(), await add()];
    const locked = await earn(a.id, 700, 5);
    await earn(b.id, 9900);
    await prisma.affiliateReferral.create({ data: { orderId: locked.id, affiliateId: a.id, source: "LINK" } });
    await prisma.affiliateClickDay.create({ data: { affiliateId: a.id, day: new Date(new Date().toISOString().slice(0, 10)), clicks: 3 } });
    const { rows, pages } = await affiliateCommissions(a.id);
    expect(pages).toBe(1);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ amount: 700, baseAmount: 7000, service: "league-of-legends rank-boost" });
    expect(rows[0].lockedUntil).not.toBeNull();
    const text = JSON.stringify(rows);
    expect(text).not.toContain(locked.id);
    expect(text).not.toContain(locked.userId);
    const activity = await affiliateActivity(a.id);
    expect(activity).toMatchObject({ clicks: 3, paidOrders: 1, inProgress: 0 });
    expect(activity.days).toHaveLength(30);
    expect(activity.days.at(-1)?.clicks).toBe(3);
    expect(await affiliateActivity(b.id)).toMatchObject({ clicks: 0, paidOrders: 0 });
  });
});

describe("payment details", () => {
  const paypal = (email: string) => ({ type: "PAYPAL", email });

  it("the affiliate saves them, an admin reads them, a change is locked, the payout keeps the hint", async () => {
    const a = await add();
    await expect(revealAffiliatePayoutMethod(admin.id, a.id)).rejects.toThrow(/not added/);
    await setPayoutMethod(a.userId, paypal("nova@pay.test"));
    await expect(revealAffiliatePayoutMethod(a.userId, a.id)).rejects.toThrow(/Only administrators/);
    expect(await revealAffiliatePayoutMethod(admin.id, a.id)).toEqual(paypal("nova@pay.test"));

    await earn(a.id, 6000);
    await acceptAffiliateRules(a.userId, AFFILIATE_RULES_VERSION);
    await recordAffiliatePayout(admin.id, a.id, { currency: "EUR", amount: 6000, method: "PAYPAL", reference: uid("PP") });
    expect((await affiliatePayouts(a.id))[0]).toMatchObject({ amount: 6000, methodHint: "PayPal no•••@pay.test" });
    const [to, type, , meta] = h.notify.mock.calls.at(-1)!;
    expect([to, type]).toEqual([a.userId, "AFFILIATE_PAYOUT"]);
    expect(NOTIFICATION_MESSAGES.AFFILIATE_PAYOUT(meta)).toMatch(/^We sent you €60\.00\. Reference: /);

    await setPayoutMethod(a.userId, paypal("thief@pay.test"));
    await expect(revealAffiliatePayoutMethod(admin.id, a.id)).rejects.toThrow(/changed recently/);
    expect(await revealAffiliatePayoutMethod(admin.id, a.id, new Date(Date.now() + 3 * DAY))).toEqual(paypal("thief@pay.test"));
  });

  it("customers still cannot save any", async () => {
    await expect(setPayoutMethod((await seedUser("CUSTOMER")).id, paypal("c@pay.test"))).rejects.toThrow(/Only active boosters and affiliates/);
  });
});

describe("account deletion", () => {
  it("waits for commission that can be paid, then stops the link and code", async () => {
    const code = uid("BYE").toUpperCase();
    const a = await add({ code, codePercent: 10 });
    await setPayoutMethod(a.userId, { type: "PAYPAL", email: "nova@pay.test" });
    await earn(a.id, 6000);
    await expect(requestAccountDeletion(a.userId)).rejects.toThrow(/commission that is not paid out/);
    await acceptAffiliateRules(a.userId, AFFILIATE_RULES_VERSION);
    await recordAffiliatePayout(admin.id, a.id, { currency: "EUR", amount: 6000, method: "PAYPAL", reference: uid("PP") });
    await earn(a.id, 100); // below the smallest payout
    const request = await requestAccountDeletion(a.userId);
    await decideAccountDeletion(admin.id, request.id, true);
    expect(await prisma.affiliate.findUnique({ where: { id: a.id } })).toMatchObject({ status: "PAUSED", name: "Deleted affiliate" });
    expect(await prisma.coupon.findUnique({ where: { code } })).toMatchObject({ active: false, note: null });
    expect(await prisma.boosterPayoutMethod.findUnique({ where: { boosterId: a.userId } })).toBeNull();
    expect(await prisma.affiliateEntry.count({ where: { affiliateId: a.id } })).toBe(3);
  });
});
