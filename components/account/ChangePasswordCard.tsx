"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useToast } from "@/components/ui/toast";
import { useTranslations } from "next-intl";

const input = "w-full rounded-md border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-white/30";

/**
 * Change the password (or set one on a Google-only account). Every device is
 * signed out; this one is signed in again right away with the new password.
 */
export function ChangePasswordCard() {
  const t = useTranslations("Account");
  const { toast } = useToast();
  const [hasPassword, setHasPassword] = useState<boolean | null>(null);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/account/password", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { hasPassword?: boolean } | null) => {
        if (alive && d) setHasPassword(Boolean(d.hasPassword));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < 8) return setError(t("pwTooShort"));
    if (next !== confirm) return setError(t("pwMismatch"));
    setBusy(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(hasPassword ? { currentPassword: current, newPassword: next } : { newPassword: next }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; email?: string };
      if (!res.ok) throw new Error(data.error ?? t("pwFailed"));
      // All sessions (this one too) are now ended: sign this device in again.
      const again = data.email ? await signIn("credentials", { email: data.email, password: next, redirect: false }) : null;
      if (!again || again.error) {
        window.location.assign("/login");
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      setHasPassword(true);
      toast({ type: "success", title: t("pwChanged"), description: t("pwChangedText") });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("pwFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-white/10 bg-white/[0.02] p-5 text-sm">
      <h2 className="font-semibold text-white">{hasPassword === false ? t("pwSetTitle") : t("pwChangeTitle")}</h2>
      <p className="text-zinc-400">
        {hasPassword === false
          ? t("pwSetText")
          : t("pwChangeText")}
      </p>
      <form onSubmit={onSubmit} className="grid max-w-md gap-2.5">
        {hasPassword !== false && (
          <input
            type="password"
            autoComplete="current-password"
            aria-label={t("pwCurrent")}
            placeholder={t("pwCurrent")}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            disabled={busy}
            className={input}
          />
        )}
        <input
          type="password"
          autoComplete="new-password"
          aria-label={t("pwNew")}
          placeholder={t("pwNewHint")}
          value={next}
          onChange={(e) => setNext(e.target.value)}
          disabled={busy}
          className={input}
        />
        <input
          type="password"
          autoComplete="new-password"
          aria-label={t("pwRepeat")}
          placeholder={t("pwRepeat")}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          disabled={busy}
          className={input}
        />
        {error ? <p className="text-xs text-rose-400">{error}</p> : null}
        <div>
          <button
            type="submit"
            disabled={busy || hasPassword === null || !next || !confirm || (hasPassword === true && !current)}
            className="rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-black disabled:opacity-50"
          >
            {busy ? t("saving") : hasPassword === false ? t("pwSetButton") : t("pwChangeTitle")}
          </button>
        </div>
      </form>
    </section>
  );
}
