/**
 * Cookie consent for analytics (Google Tag Manager → Google Analytics and
 * Microsoft Clarity). The choice is kept in localStorage under CONSENT_KEY as
 * "granted" or "denied"; no choice yet means analytics stay off and the
 * cookie banner shows.
 *
 * Google Consent Mode v2: components/analytics/GoogleTagManager.tsx sets the
 * defaults to "denied" (or "granted" when the visitor accepted before) before
 * Tag Manager loads; setConsent() sends the update and a "consent_update"
 * event that Tag Manager can use as a trigger.
 */
export const CONSENT_KEY = "lb.consent";
export type Consent = "granted" | "denied";

let listeners: (() => void)[] = [];

export function readConsent(): Consent | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return "denied"; // storage blocked: no tracking, no banner
  }
}

export function subscribeConsent(cb: () => void): () => void {
  listeners.push(cb);
  return () => {
    listeners = listeners.filter((l) => l !== cb);
  };
}

type GtagWindow = Window & { dataLayer?: unknown[] };

export function setConsent(value: Consent): void {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    /* ignore */
  }
  const w = window as GtagWindow;
  w.dataLayer = w.dataLayer || [];
  // gtag() must push the arguments object, not an array.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const gtag = function (..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  gtag("consent", "update", {
    analytics_storage: value,
    ad_storage: value,
    ad_user_data: value,
    ad_personalization: value,
  });
  w.dataLayer.push({ event: "consent_update", consent: value });
  listeners.forEach((l) => l());
}

/** Forget the choice so the banner shows again (footer "Cookie settings"). */
export function resetConsent(): void {
  try {
    localStorage.removeItem(CONSENT_KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}
