"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { AFFILIATE_RULES_PATH } from "@/lib/affiliates/rules";

const input = "mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-violet-400";

export function AffiliateApplyForm() {
  const t = useTranslations("BecomeAffiliate");
  const id = useId();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    setState("busy");
    setError(null);
    try {
      const res = await fetch("/api/affiliates/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (res.ok) return setState("done");
      setError(t(res.status === 429 ? "tooMany" : res.status === 400 ? "invalid" : res.status === 403 ? "closed" : "error"));
    } catch {
      setError(t("error"));
    }
    setState("idle");
  }

  if (state === "done")
    return (
      <p role="status" className="mt-4 rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
        {t("done")}
      </p>
    );
  return (
    <form onSubmit={submit} className="mt-6 space-y-5 text-sm text-zinc-300">
      <label className="block">
        {t("name")}
        <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={input} />
      </label>
      <div>
        <label htmlFor={`${id}-email`}>{t("email")}</label>
        <input id={`${id}-email`} name="email" type="email" required maxLength={254} autoComplete="email" aria-describedby={`${id}-email-note`} className={input} />
        <p id={`${id}-email-note`} className="mt-1.5 text-xs text-zinc-400">
          {t("emailNote")}
        </p>
      </div>
      <label className="block">
        {t("channel")}
        <input name="channel" required maxLength={300} inputMode="url" dir="ltr" placeholder="twitch.tv/nova" className={input} />
      </label>
      <div>
        <label htmlFor={`${id}-message`}>{t("message")}</label>
        <textarea id={`${id}-message`} name="message" required minLength={20} maxLength={1000} rows={5} aria-describedby={`${id}-message-note`} className={input} />
        <p id={`${id}-message-note`} className="mt-1 text-xs text-zinc-400">
          {t("messageHint")}
        </p>
      </div>
      {/* For bots only: people never see or reach it. */}
      <div hidden>
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>
      <p className="text-xs leading-5 text-zinc-400">
        {t.rich("rules", {
          rules: (c) => (
            <Link href={AFFILIATE_RULES_PATH} target="_blank" className="text-zinc-200 underline underline-offset-4 hover:text-white">
              {c}
            </Link>
          ),
        })}
      </p>
      <button type="submit" disabled={state === "busy"} className="rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-400 disabled:opacity-60">
        {state === "busy" ? t("sending") : t("submit")}
      </button>
      {error ? <p role="alert" className="text-sm text-rose-300">{error}</p> : null}
    </form>
  );
}
