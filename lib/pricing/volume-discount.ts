/**
 * "Spend more, save more" (client 2026-12-02, same tiers as gameboost.com):
 * an automatic discount by order size, 5% on every order, 10% from $50,
 * 15% from $100. Thresholds are in USD minor units and converted to the
 * order currency. It never stacks with a coupon: the customer gets the
 * bigger of the two. Like coupons it is paid from the platform fee
 * (engine computeDiscount caps it), so the booster share never changes.
 * Safe for client and server.
 */
export interface VolumeTier {
  /** Order subtotal (USD minor units) from which the tier applies. */
  minAmount: number;
  bps: number;
}

export const DEFAULT_VOLUME_TIERS: VolumeTier[] = [
  { minAmount: 0, bps: 500 },
  { minAmount: 5000, bps: 1000 },
  { minAmount: 10000, bps: 1500 },
];

export interface VolumeDiscount {
  /** Discount of the tier the order is in (0 when none). */
  bps: number;
  /** Requested discount amount on the subtotal, in the order currency. */
  amount: number;
  /** The next tier, and how much more the customer must add to reach it. */
  next: { bps: number; minAmount: number; remaining: number } | null;
}

/**
 * Tier for `subtotal` (order currency). `usdFactor` converts USD amounts to
 * the order currency (1 for USD; null when no rate: no discount then).
 */
export function volumeDiscount(subtotal: number, tiers: VolumeTier[], usdFactor: number | null): VolumeDiscount {
  if (usdFactor === null || subtotal <= 0 || tiers.length === 0) return { bps: 0, amount: 0, next: null };
  const local = [...tiers]
    .map((t) => ({ bps: t.bps, minAmount: Math.round(t.minAmount * usdFactor) }))
    .sort((a, b) => a.minAmount - b.minAmount);
  const current = [...local].reverse().find((t) => subtotal >= t.minAmount) ?? null;
  const next = local.find((t) => t.minAmount > subtotal) ?? null;
  const bps = current?.bps ?? 0;
  return {
    bps,
    amount: Math.floor((subtotal * bps) / 10_000),
    next: next ? { bps: next.bps, minAmount: next.minAmount, remaining: next.minAmount - subtotal } : null,
  };
}
