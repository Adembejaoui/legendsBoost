/** Affiliate rules without I/O: names, emails and balances. Safe for client and server. */

/** How long a link visit is remembered in the browser (after consent). */
export const REFERRAL_DAYS = 30;

/** "?ref=" value as stored, or null when it cannot be an affiliate name. */
export function normalizeRef(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.trim().toLowerCase();
  return /^[a-z0-9_-]{3,32}$/.test(s) ? s : null;
}

/** Same inbox = same person: ignores case, "+tag" and Gmail dots. */
export function sameInbox(a: string, b: string): boolean {
  const key = (email: string) => {
    const [local = "", domain = ""] = email.trim().toLowerCase().split("@");
    const gmail = domain === "gmail.com" || domain === "googlemail.com";
    const name = local.split("+")[0];
    return `${gmail ? name.replaceAll(".", "") : name}@${gmail ? "gmail.com" : domain}`;
  };
  return key(a) === key(b);
}

export interface AffiliateEntryLike {
  kind: "EARN" | "REVERSE" | "PAYOUT" | "PAYOUT_VOID";
  amount: number;
  orderId: string | null;
  availableAt: Date | null;
}

export interface AffiliateBalance {
  /** Commission still locked (net of refunds on those orders). */
  pending: number;
  /** Can be paid now. */
  available: number;
  /** Refunds after a payout: taken from the next commission. */
  debt: number;
  /** Paid out so far. */
  paid: number;
  /** Commission earned, net of refunds. */
  earned: number;
}

/** Balance of one affiliate in one currency. A refund counts against its own order's commission. */
export function affiliateBalance(entries: AffiliateEntryLike[], now: Date): AffiliateBalance {
  const locked = new Set(entries.filter((e) => e.kind === "EARN" && e.availableAt && e.availableAt > now).map((e) => e.orderId));
  let pending = 0;
  let settled = 0;
  let paid = 0;
  let earned = 0;
  for (const e of entries) {
    if (e.kind === "PAYOUT" || e.kind === "PAYOUT_VOID") {
      paid -= e.amount;
      settled += e.amount;
      continue;
    }
    earned += e.amount;
    if (locked.has(e.orderId)) pending += e.amount;
    else settled += e.amount;
  }
  return { pending, available: Math.max(0, settled), debt: Math.max(0, -settled), paid, earned };
}
