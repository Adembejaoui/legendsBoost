"use client";

import { useEffect } from "react";
import { normalizeRef } from "@/lib/affiliates/state";
import { rememberReferral, watchReferralConsent } from "@/lib/affiliates/client";

/** The link already handled on this page load: a remount (language change) is not a new visit. */
let handled: string | null = null;

/** Reads ?ref=<affiliate> when the site is opened, counts the visit and remembers it for the checkout. */
export function ReferralCapture() {
  useEffect(() => {
    const stop = watchReferralConsent();
    const ref = normalizeRef(new URLSearchParams(window.location.search).get("ref"));
    if (ref && ref !== handled) {
      handled = ref;
      fetch("/api/affiliates/click", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ref }) })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { valid?: boolean } | null) => {
          if (d?.valid) rememberReferral(ref);
        })
        .catch(() => {});
    }
    return stop;
  }, []);
  return null;
}
