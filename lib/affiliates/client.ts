/**
 * The affiliate link the visitor came through, in the browser.
 *
 * Before the visitor accepts cookies it only lives in this page's memory
 * (nothing is stored on the device); after "Accept" it is kept for
 * REFERRAL_DAYS in localStorage. "Reject" or a reset of the choice removes it.
 * The last link opened wins. The checkout sends it with the order.
 */
import { readConsent, subscribeConsent } from "@/lib/analytics/consent";
import { normalizeRef, REFERRAL_DAYS } from "./state";

export const REFERRAL_KEY = "lb.ref";
let memory: string | null = null;

function persist() {
  const consent = readConsent();
  try {
    if (consent !== "granted") localStorage.removeItem(REFERRAL_KEY);
    else if (memory) localStorage.setItem(REFERRAL_KEY, JSON.stringify({ ref: memory, until: Date.now() + REFERRAL_DAYS * 86_400_000 }));
  } catch {
    /* storage blocked: memory only */
  }
}

/** Remember an affiliate the server confirmed. */
export function rememberReferral(ref: string): void {
  memory = normalizeRef(ref) ?? memory;
  persist();
}

/** Keep storage in line with the cookie choice. Returns the unsubscribe function. */
export function watchReferralConsent(): () => void {
  return subscribeConsent(persist);
}

export function currentReferral(): string | null {
  if (memory) return memory;
  try {
    const v = JSON.parse(localStorage.getItem(REFERRAL_KEY) ?? "null") as { ref?: unknown; until?: unknown } | null;
    if (v && typeof v.until === "number" && v.until > Date.now()) return normalizeRef(v.ref);
  } catch {
    /* unreadable: none */
  }
  return null;
}
