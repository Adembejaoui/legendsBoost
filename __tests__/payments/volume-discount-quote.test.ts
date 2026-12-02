// @vitest-environment node
/* eslint-disable @typescript-eslint/no-explicit-any -- route/mocks plumbing */
/**
 * "Spend more, save more" in the real quote (2026-12-02): the bigger of the
 * order-size tier and a coupon applies, never both; a smaller coupon is set
 * aside without stopping the order. In-memory PostgreSQL, all migrations.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";

const h = vi.hoisted(() => ({ offers: [] as any[], checkouts: [] as any[] }));

vi.mock("@/lib/prisma", async () => ({ default: await (await import("../support/pg-test-db")).getTestPrisma() }));
vi.mock("@/lib/notifications/service", () => ({ createNotificationsForEvent: vi.fn(async () => {}), createNotification: vi.fn(async () => {}) }));
vi.mock("@/lib/realtime/broadcast", () => ({ revokeOrderAccess: vi.fn(), broadcastToOrder: vi.fn(), broadcastToUser: vi.fn() }));
vi.mock("@/lib/catalog/game-services", async (orig) => ({
  ...(await orig<typeof import("@/lib/catalog/game-services")>()),
  getGameServiceOffer: (g: string, s: string) => h.offers.find((o) => o.gameSlug === g && o.serviceSlug === s),
}));
vi.mock("@/lib/config/checkout-options", () => ({
  getCheckoutConfig: (g: string, s: string) => h.checkouts.find((c) => c.gameSlug === g && c.serviceSlug === s),
}));
// 1 USD = 1 EUR, so the USD thresholds read as euros here.
vi.mock("@/lib/currency/rates", async (orig) => ({
  ...(await orig<typeof import("@/lib/currency/rates")>()),
  getFxRates: async () => ({ base: "EUR", date: "2026-12-02", fetchedAt: new Date().toISOString(), rates: { EUR: 1, USD: 1 } }),
}));

import { closeTestDb, getTestPrisma, uid } from "../support/pg-test-db";
import { configurePrice, rankCheckout, rankOffer, seedUser } from "../support/payment-fixtures";
import { buildServerQuote } from "@/lib/pricing/service";
import { createCoupon } from "@/lib/pricing/coupon-admin.service";
import { createOrderForCustomer } from "@/lib/orders/order-creation.service";
import { clearConfigCache, setConfig } from "@/lib/config";

let admin: { id: string };
let customer: { id: string };

// Gold IV -> Gold I = base 25.00 + 3 x 25.00 = 100.00 EUR.
const request = (extra: Record<string, unknown> = {}) => ({
  gameSlug: "league-of-legends",
  serviceSlug: "rank-boost",
  configuration: { currentRank: { tierId: "gold", divisionId: "iv" }, targetRank: { tierId: "gold", divisionId: "i" } },
  selectedOptions: [],
  riskAccepted: true as const,
  ...extra,
});

beforeAll(async () => {
  await getTestPrisma();
  h.offers.push(rankOffer);
  h.checkouts.push(rankCheckout);
  admin = await seedUser("ADMIN");
  customer = await seedUser("CUSTOMER");
  await configurePrice(admin.id, 2500, 2500);
  await setConfig(admin.id, "volume_discount_tiers", [
    { minAmount: 0, bps: 500 },
    { minAmount: 5000, bps: 1000 },
    { minAmount: 10000, bps: 1500 },
  ]);
  clearConfigCache();
}, 60_000);
afterAll(closeTestDb);

describe("spend more, save more in the quote", () => {
  it("a 100.00 order gets 15% automatically, from the platform fee", async () => {
    const q = await buildServerQuote(request() as any);
    expect(q.volume).toMatchObject({ bps: 1500, applied: true, next: null });
    expect(q.quote.discountAmount).toBe(1500);
    expect(q.quote.totalAmount).toBe(8500);
    expect(q.quote.commission.platformFeeAmount + q.quote.commission.boosterShareAmount).toBe(8500);
  });

  it("a bigger coupon replaces it (no stacking)", async () => {
    await createCoupon(admin.id, { code: "TWENTY", type: "PERCENT", percent: 20, perCustomerLimit: 5 });
    const q = await buildServerQuote(request({ couponCode: "TWENTY" }) as any, undefined, { customerId: customer.id });
    expect(q.coupon).toMatchObject({ applied: true });
    expect(q.volume).toMatchObject({ applied: false });
    expect(q.quote.discountAmount).toBe(2000);
  });

  it("a smaller coupon is set aside and does not stop the order", async () => {
    await createCoupon(admin.id, { code: "FIVE", type: "PERCENT", percent: 5, perCustomerLimit: 5 });
    const q = await buildServerQuote(request({ couponCode: "FIVE" }) as any, undefined, { customerId: customer.id });
    expect(q.coupon).toMatchObject({ applied: false, superseded: true });
    expect(q.volume).toMatchObject({ applied: true });
    expect(q.quote.discountAmount).toBe(1500);
    const { order } = await createOrderForCustomer(customer.id, request({ couponCode: "FIVE" }) as any, uid("idem-volume"));
    const snap = await (await getTestPrisma()).orderPricingSnapshot.findUnique({ where: { orderId: order.id } });
    expect(snap).toMatchObject({ discountAmount: 1500, couponId: null });
    expect((snap?.breakdown as any).volumeDiscount).toEqual({ bps: 1500 });
  });
});
