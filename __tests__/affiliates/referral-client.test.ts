// @vitest-environment jsdom
/** The affiliate link in the browser: nothing is stored before "Accept". */
import { beforeEach, describe, expect, it, vi } from "vitest";

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});
const load = async () => ({ ...(await import("@/lib/affiliates/client")), ...(await import("@/lib/analytics/consent")) });

describe("referral memory", () => {
  it("stays in memory until the visitor accepts, and Reject removes it", async () => {
    const m = await load();
    m.watchReferralConsent();
    m.rememberReferral("Nova");
    expect(m.currentReferral()).toBe("nova");
    expect(localStorage.getItem(m.REFERRAL_KEY)).toBeNull();
    m.setConsent("granted");
    expect(localStorage.getItem(m.REFERRAL_KEY)).toContain("nova");
    m.setConsent("denied");
    expect(localStorage.getItem(m.REFERRAL_KEY)).toBeNull();
  });

  it("is read back on the next visit, for 30 days", async () => {
    const first = await load();
    first.setConsent("granted");
    first.rememberReferral("nova");
    vi.resetModules();
    const next = await load();
    expect(next.currentReferral()).toBe("nova");
    localStorage.setItem(next.REFERRAL_KEY, JSON.stringify({ ref: "nova", until: Date.now() - 1 }));
    expect(next.currentReferral()).toBeNull();
  });
});
