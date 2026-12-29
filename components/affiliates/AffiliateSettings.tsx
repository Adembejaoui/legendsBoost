"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";

async function patch(body: unknown) {
  const res = await fetch("/api/affiliates/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "Could not save.");
}

export function AcceptRules({ version }: { version: string }) {
  const router = useRouter();
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function accept() {
    setBusy(true);
    setError(null);
    try {
      await patch({ acceptRules: version });
      router.push("/dashboard/affiliate");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4 border-t border-white/10 pt-5">
      <label className="flex items-start gap-3 text-sm text-white">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 size-4 accent-violet-500" />
        I have read the affiliate rules and agree to follow them.
      </label>
      <button type="button" disabled={!agreed || busy} onClick={() => void accept()} className="rounded-md bg-violet-500 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-400 disabled:opacity-50">
        {busy ? "Saving…" : "Accept and open my dashboard"}
      </button>
      {error ? <p role="alert" className="text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}

export function CommissionEmails({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function change(next: boolean) {
    setOn(next);
    setBusy(true);
    setError(null);
    try {
      await patch({ commissionEmails: next });
    } catch (e) {
      setOn(!next);
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <label className="flex items-start gap-3 text-sm text-white">
        <input type="checkbox" checked={on} disabled={busy} onChange={(e) => void change(e.target.checked)} className="mt-1 size-4 accent-violet-500" />
        <span>
          Email me when I earn commission
          <span className="block text-xs text-zinc-400">Emails about payouts are always sent.</span>
        </span>
      </label>
      {error ? <p role="alert" className="mt-2 text-sm text-rose-300">{error}</p> : null}
    </div>
  );
}
