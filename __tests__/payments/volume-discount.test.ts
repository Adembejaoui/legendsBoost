// @vitest-environment node
import { describe, expect, it } from "vitest";

describe("spend more, save more (2026-12-02)", async () => {
  // The real tiers (setup.ts turns the default off for other tests).
  const { volumeDiscount } = await import("@/lib/pricing/volume-discount");
  const tiers = [
    { minAmount: 0, bps: 500 },
    { minAmount: 5000, bps: 1000 },
    { minAmount: 10000, bps: 1500 },
  ];

  it("5% on every order, 10% from $50, 15% from $100", () => {
    expect(volumeDiscount(2000, tiers, 1)).toEqual({ bps: 500, amount: 100, next: { bps: 1000, minAmount: 5000, remaining: 3000 } });
    expect(volumeDiscount(5000, tiers, 1)).toMatchObject({ bps: 1000, amount: 500, next: { bps: 1500, remaining: 5000 } });
    expect(volumeDiscount(25000, tiers, 1)).toEqual({ bps: 1500, amount: 3750, next: null });
  });

  it("thresholds follow the order currency; no rate means no discount", () => {
    // 1 USD = 3.67 AED: the 10% tier starts at 183.50 AED.
    expect(volumeDiscount(18000, tiers, 3.67)).toMatchObject({ bps: 500, next: { minAmount: 18350, remaining: 350 } });
    expect(volumeDiscount(18350, tiers, 3.67).bps).toBe(1000);
    expect(volumeDiscount(18350, tiers, null)).toEqual({ bps: 0, amount: 0, next: null });
    expect(volumeDiscount(18350, [], 1)).toEqual({ bps: 0, amount: 0, next: null });
  });

  it("rounds the discount down, never in the customer's disfavour beyond a cent", () => {
    expect(volumeDiscount(999, tiers, 1).amount).toBe(49);
  });
});
