"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { useTranslations } from "next-intl";

/** Customer: order update emails on/off (2026-12-02). Saved at once. */
export function EmailPreferencesCard({ initial }: { initial: boolean }) {
  const t = useTranslations("CustomerProfile");
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle(next: boolean) {
    setBusy(true);
    setError(null);
    setOn(next);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderUpdateEmails: next }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setOn(!next);
      setError(t("emailsError"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-white/10 bg-[#111319] p-5">
      <label className="flex cursor-pointer items-start justify-between gap-4">
        <span className="flex items-start gap-3">
          <Mail className="mt-0.5 size-5 shrink-0 text-violet-300" aria-hidden />
          <span>
            <span className="block text-sm font-semibold text-white">{t("emailsTitle")}</span>
            <span className="block text-xs text-zinc-400">{t("emailsText")}</span>
          </span>
        </span>
        <input
          type="checkbox"
          role="switch"
          checked={on}
          disabled={busy}
          onChange={(e) => void toggle(e.target.checked)}
          className="mt-1 size-4 shrink-0 accent-violet-500"
        />
      </label>
      {error ? <p role="alert" className="mt-2 text-xs text-rose-400">{error}</p> : null}
    </section>
  );
}
