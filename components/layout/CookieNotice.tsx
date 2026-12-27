"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { readConsent, resetConsent, setConsent, subscribeConsent } from "@/lib/analytics/consent";

/**
 * Cookie banner. Necessary cookies (sign-in, checkout, language, currency)
 * are always on; Google Analytics and Microsoft Clarity (through Google Tag
 * Manager) only run after "Accept". "Reject" is as easy as "Accept", and the
 * footer's "Cookie settings" brings the banner back.
 */
export function CookieNotice() {
  const t = useTranslations("CookieNotice");
  const choice = useSyncExternalStore(subscribeConsent, readConsent, () => "denied" as const);
  if (choice) return null;
  // Bottom-start corner and narrow, so it never sits under the live chat
  // (tawk.to's button and window live in the bottom-end corner).
  return (
    <div role="region" aria-label={t("region")} className="fixed bottom-3 start-3 end-24 z-50 rounded-xl sm:end-auto sm:max-w-sm border border-white/10 bg-[#111319]/95 p-4 text-sm text-zinc-300 shadow-xl backdrop-blur">
      <p>
        {t("text")}{" "}
        <Link href="/privacy" className="text-violet-300 underline-offset-2 hover:underline">
          {t("privacy")}
        </Link>
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setConsent("granted")}
          className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-black"
        >
          {t("accept")}
        </button>
        <button
          type="button"
          onClick={() => setConsent("denied")}
          className="rounded-md border border-white/20 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10"
        >
          {t("reject")}
        </button>
      </div>
    </div>
  );
}

/** Footer link that brings the banner back so the visitor can change their choice. */
export function CookieSettingsButton({ className }: { className?: string }) {
  const t = useTranslations("CookieNotice");
  return (
    <button type="button" onClick={resetConsent} className={className}>
      {t("settings")}
    </button>
  );
}
