// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any -- route/mocks plumbing */
/**
 * Guest checkout (2026-12-10): buy with only an email, then receive a
 * password once Stripe confirms the payment. In-memory PostgreSQL + fake
 * Stripe, like payment-flow.test.ts.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from "vitest";
import type { NextRequest } from "next/server";

const h = vi.hoisted(() => ({
  getSessionUser: vi.fn(),
  offers: [] as any[],
  checkouts: [] as any[],
  stripe: null as any,
  emails: [] as any[],
  emailFails: false,
}));

vi.mock("@/lib/prisma", async () => ({ default: await (await import("../support/pg-test-db")).getTestPrisma() }));
vi.mock("@/lib/auth/guards", () => ({ getSessionUser: h.getSessionUser }));
vi.mock("@/lib/notifications/service", () => ({ createNotificationsForEvent: vi.fn(async () => {}), createNotification: vi.fn(async () => {}) }));
vi.mock("@/lib/realtime/broadcast", () => ({ revokeOrderAccess: vi.fn(), broadcastToOrder: vi.fn(), broadcastToUser: vi.fn() }));
vi.mock("@/lib/catalog/game-services", () => ({
  getGameServiceOffer: (g: string, s: string) => h.offers.find((o) => o.gameSlug === g && o.serviceSlug === s),
}));
vi.mock("@/lib/config/checkout-options", () => ({
  getCheckoutConfig: (g: string, s: string) => h.checkouts.find((c) => c.gameSlug === g && c.serviceSlug === s),
}));
vi.mock("@/lib/stripe/server", async (orig) => {
  const actual = await orig<typeof import("@/lib/stripe/server")>();
  return { ...actual, getStripe: () => h.stripe.client };
});
vi.mock("@/lib/email/send", async (orig) => {
  const actual = await orig<typeof import("@/lib/email/send")>();
  return {
    ...actual,
    emailConfigured: () => true,
    sendEmail: vi.fn(async (m: any) => {
      if (h.emailFails) return { sent: false };
      h.emails.push(m);
      return { sent: true };
    }),
  };
});

import { closeTestDb, getTestPrisma, uid } from "../support/pg-test-db";
import { createFakeStripe, stripeEvent, WEBHOOK_SECRET } from "../support/fake-stripe";
import { configurePrice, deliver, rankCheckout, rankOffer, seedUser, sessionFor, setConfig } from "../support/payment-fixtures";
import { POST as guestOrder } from "@/app/api/orders/guest/route";
import { GET as paymentStatus } from "@/app/api/orders/[orderId]/payment/route";
import { dispatchOutbox } from "@/lib/payments/outbox";
import { verifyPassword, hashPassword } from "@/lib/auth/password";
import { generatePassword, isGuestAccount, maskEmail } from "@/lib/checkout/guest";

let prisma: Awaited<ReturnType<typeof getTestPrisma>>;

const orderBody = {
  gameSlug: "league-of-legends",
  serviceSlug: "rank-boost",
  configuration: { currentRank: { tierId: "gold", divisionId: "iv" }, targetRank: { tierId: "gold", divisionId: "i" } },
  selectedOptions: [],
  riskAccepted: true,
};

function guestRequest(email: string, key = uid("guest-idem-key"), extra: Record<string, unknown> = {}) {
  return guestOrder(
    new Request("http://t/api/orders/guest", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": key, "x-forwarded-for": `10.0.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}` },
      body: JSON.stringify({ email, order: orderBody, ...extra }),
    }) as unknown as NextRequest
  );
}

async function payGuestOrder(orderId: string) {
  const payment = await prisma.payment.findFirstOrThrow({ where: { orderId } });
  const res = await deliver(stripeEvent("checkout.session.completed", await sessionFor(payment.id)));
  expect(res.status).toBe(200);
  await dispatchOutbox({ limit: 50 });
  return payment;
}

beforeAll(async () => {
  process.env.STRIPE_WEBHOOK_SECRET = WEBHOOK_SECRET;
  process.env.APP_URL = "https://staging.legendsboost.test";
  prisma = await getTestPrisma();
  h.offers.push(rankOffer);
  h.checkouts.push(rankCheckout);
  const admin = await seedUser("ADMIN");
  await configurePrice(admin.id, 2500, 2500);
  await setConfig("claim_now_discount_bps", 0);
}, 60_000);
afterAll(closeTestDb);
beforeEach(() => {
  h.stripe = createFakeStripe();
  h.getSessionUser.mockResolvedValue(null);
  h.emails = [];
  h.emailFails = false;
});

describe("guest checkout", () => {
  it("creates a guest account and a Stripe checkout, then emails a working password after payment", async () => {
    const email = `${uid("buyer")}@Example.test`;
    const res = await guestRequest(email);
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.url).toMatch(/^https?:\/\//);

    const user = await prisma.user.findUniqueOrThrow({ where: { email: email.toLowerCase() }, include: { customerProfile: true, _count: { select: { accounts: true } } } });
    expect(user.role).toBe("CUSTOMER");
    expect(user.passwordHash).toBeNull();
    expect(user.customerProfile).not.toBeNull();
    expect(isGuestAccount(user)).toBe(true);

    // Not signed in: the success page reads the status with the Stripe session id only.
    const payment = await prisma.payment.findFirstOrThrow({ where: { orderId: body.order.id } });
    const statusReq = (sid: string | null) =>
      paymentStatus(new Request(`http://t/api/orders/${body.order.id}/payment${sid ? `?session_id=${sid}` : ""}`), { params: Promise.resolve({ orderId: body.order.id }) });
    expect((await statusReq(null)).status).toBe(401);
    expect((await statusReq("cs_wrong")).status).toBe(404);

    await payGuestOrder(body.order.id);

    const after = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(after.passwordHash).toBeTruthy();
    const mail = h.emails.find((m) => m.subject === "Your LegendsBoost account");
    expect(mail?.to).toBe(email.toLowerCase());
    const password = /Password: (\S+)/.exec(mail.text)?.[1];
    expect(password).toHaveLength(14);
    expect(await verifyPassword(password!, after.passwordHash!)).toBe(true);
    expect(mail.action.url).toContain(encodeURIComponent(`/dashboard/${body.order.id}`));

    const ok = await statusReq(payment.stripeCheckoutSessionId);
    expect(ok.status).toBe(200);
    const status = await ok.json();
    expect(status.paid).toBe(true);
    expect(status.guestEmail).toBe(maskEmail(email.toLowerCase()));
    expect(status.guestKind).toBe("new");

    // Sent once, even if the outbox runs again.
    await dispatchOutbox({ limit: 50 });
    expect(h.emails.filter((m) => m.subject === "Your LegendsBoost account")).toHaveLength(1);

    // It is a normal account now: buying with that email again needs signing in.
    const again = await guestRequest(email);
    expect(again.status).toBe(409);
    expect((await again.json()).code).toBe("EMAIL_HAS_ACCOUNT");
  });

  it("asks for the password when the email has an account, and can add the order to it without signing in", async () => {
    const owner = await seedUser("CUSTOMER");
    const hash = await hashPassword("secret-123");
    await prisma.user.update({ where: { id: owner.id }, data: { passwordHash: hash } });
    const email = `${owner.id}@t.test`;

    // First try: the checkout must ask for the password.
    const r1 = await guestRequest(email);
    expect(r1.status).toBe(409);
    expect((await r1.json()).code).toBe("EMAIL_HAS_ACCOUNT");
    expect(await prisma.order.count({ where: { userId: owner.id } })).toBe(0);

    // "Continue without signing in": the order goes to that account.
    const r2 = await guestRequest(email, uid("guest-idem-key"), { attachToExisting: true });
    expect(r2.status).toBe(201);
    const { order } = await r2.json();
    expect((await prisma.order.findUniqueOrThrow({ where: { id: order.id } })).userId).toBe(owner.id);

    const payment = await payGuestOrder(order.id);
    // The owner is told to sign in and check it; the password is untouched.
    const mails = h.emails.filter((m) => m.to === email);
    expect(mails.map((m) => m.subject)).toContain("A new order was placed with your email");
    expect(mails.map((m) => m.subject)).not.toContain("Your LegendsBoost account");
    expect((await prisma.user.findUniqueOrThrow({ where: { id: owner.id } })).passwordHash).toBe(hash);

    const status = await (
      await paymentStatus(new Request(`http://t/api/orders/${order.id}/payment?session_id=${payment.stripeCheckoutSessionId}`), { params: Promise.resolve({ orderId: order.id }) })
    ).json();
    expect(status.guestKind).toBe("existing");

    // A normal paid order of that customer sends no such email.
    h.emails = [];
    const { createPaidOrder } = await import("../support/payment-fixtures");
    await createPaidOrder(owner.id);
    await dispatchOutbox({ limit: 50 });
    expect(h.emails.map((m) => m.subject)).not.toContain("A new order was placed with your email");
  });

  it("never uses booster or admin emails, even without signing in", async () => {
    const booster = await seedUser("BOOSTER");
    const r = await guestRequest(`${booster.id}@t.test`, uid("guest-idem-key"), { attachToExisting: true });
    expect(r.status).toBe(409);
    expect((await r.json()).code).toBe("EMAIL_NOT_ALLOWED");

    const withGoogle = await seedUser("CUSTOMER");
    await prisma.account.create({ data: { userId: withGoogle.id, type: "oauth", provider: "google", providerAccountId: uid("g") } });
    expect((await (await guestRequest(`${withGoogle.id}@t.test`)).json()).code).toBe("EMAIL_HAS_ACCOUNT");
    expect(await prisma.order.count({ where: { userId: booster.id } })).toBe(0);
  });

  it("reuses the guest account of an unpaid earlier attempt", async () => {
    const email = `${uid("again")}@t.test`;
    expect((await guestRequest(email)).status).toBe(201);
    expect((await guestRequest(email)).status).toBe(201);
    expect(await prisma.user.count({ where: { email } })).toBe(1);
  });

  it("keeps the account passwordless when the email is not delivered, so a retry sends a new one", async () => {
    const email = `${uid("bounce")}@t.test`;
    const body = await (await guestRequest(email)).json();
    h.emailFails = true;
    await payGuestOrder(body.order.id);
    const user = await prisma.user.findUniqueOrThrow({ where: { email } });
    expect(user.passwordHash).toBeNull();
    const row = await prisma.outboxEvent.findFirstOrThrow({ where: { dedupeKey: `guest-account:${body.order.id}` } });
    expect(row.status).toBe("PENDING");
    expect(row.lastError).toContain("not accepted");

    h.emailFails = false;
    await prisma.outboxEvent.update({ where: { id: row.id }, data: { availableAt: new Date() } });
    await dispatchOutbox({ limit: 50 });
    expect((await prisma.user.findUniqueOrThrow({ where: { email } })).passwordHash).toBeTruthy();
  });

  it("attaches the billing name and country to the Stripe payment, and the payment still verifies", async () => {
    const res = await guestRequest(`${uid("billing")}@t.test`, undefined, { billing: { name: "  Test Customer ", country: "AE" } });
    expect(res.status).toBe(201);
    const { params } = h.stripe.state.sessionCreateCalls[0];
    expect(params.metadata).toMatchObject({ billingName: "Test Customer", billingCountry: "AE" });
    expect(params.payment_intent_data.metadata).toEqual(params.metadata);
    const orderId = (await res.json()).order.id;
    await payGuestOrder(orderId);
    expect((await prisma.order.findUniqueOrThrow({ where: { id: orderId } })).paymentVerifiedAt).toBeTruthy();
  });

  it("rejects invalid billing details before creating anything", async () => {
    const email = `${uid("badbilling")}@t.test`;
    for (const billing of [{ name: "", country: "AE" }, { name: "Test Customer", country: "ZZ" }, { name: "x".repeat(121), country: "AE" }]) {
      expect((await guestRequest(email, undefined, { billing })).status).toBe(400);
    }
    expect(await prisma.user.findUnique({ where: { email } })).toBeNull();
    expect(h.stripe.state.sessionCreateCalls).toHaveLength(0);
  });

  it("rejects bad input and signed-in callers", async () => {
    expect((await guestRequest("not-an-email")).status).toBe(400);
    h.getSessionUser.mockResolvedValue({ id: "someone", email: "x@t.test", role: "CUSTOMER" });
    expect((await guestRequest(`${uid("signed")}@t.test`)).status).toBe(400);
  });

  it("generates readable 14-character passwords and masks emails", () => {
    const a = generatePassword();
    expect(a).toMatch(/^[A-HJ-NP-Za-km-z2-9]{14}$/);
    expect(generatePassword()).not.toBe(a);
    expect(maskEmail("alice@gmail.com")).toBe("a•••@gmail.com");
  });
});
