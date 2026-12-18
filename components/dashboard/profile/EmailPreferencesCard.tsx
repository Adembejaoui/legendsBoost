"use client";

import { useState } from "react";
import { Mail, Megaphone } from "lucide-react";
import { useTranslations } from "next-intl";

type Pref = "orderUpdateEmails" | "marketingEmails";

/** Customer: order update emails (2026-12-02) and news & offers (2026-12-18) on/off. Saved at once. */
export function EmailPreferencesCard({ initial, initialMarketing = true }: { initial: boolean; initialMarketing?: boolean }) {
  const t = useTranslations("CustomerProfile");
  const [on, setOn] = useState<Record<Pref, boolean>>({ orderUpdateEmails: initial, marketingEmails: initialMarketing });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function toggle(key: Pref, next: boolean) {
    setBusy(true);
    setError(null);
    setOn((o) => ({ ...o, [key]: next }));
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [key]: next }),
      });
      if (!res.ok) throw new Error();
    } catch {
      setOn((o) => ({ ...o, [key]: !next }));
      setError(t("emailsError"));
    } finally {
      setBusy(false);
    }
  }

  const rows: { key: Pref; Icon: typeof Mail; title: string; text: string }[] = [
    { key: "orderUpdateEmails", Icon: Mail, title: t("emailsTitle"), text: t("emailsText") },
    { key: "marketingEmails", Icon: Megaphone, title: t("marketingTitle"), text: t("marketingText") },
  ];

  return (
    <section className="space-y-4 rounded-xl border border-white/10 bg-[#111319] p-5">
      {rows.map(({ key, Icon, title, text }) => (
        <label key={key} className="flex cursor-pointer items-start justify-between gap-4">
          <span className="flex items-start gap-3">
            <Icon className="mt-0.5 size-5 shrink-0 text-violet-300" aria-hidden />
            <span>
              <span className="block text-sm font-semibold text-white">{title}</span>
              <span className="block text-xs text-zinc-400">{text}</span>
            </span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={on[key]}
            disabled={busy}
            onChange={(e) => void toggle(key, e.target.checked)}
            className="mt-1 size-4 shrink-0 accent-violet-500"
          />
        </label>
      ))}
      {error ? <p role="alert" className="text-xs text-rose-400">{error}</p> : null}
    </section>
  );
}
