"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";

/** Approve (trial) or reject a booster application, inline. Same routes as the applications list. */
export function ApplicationDecision({ userId }: { userId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function send(path: "approve" | "reject", body?: unknown) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/boosters/${userId}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      if (!res.ok) {
        setError((await res.json().catch(() => ({}))).error ?? (path === "approve" ? "Approval failed" : "Rejection failed"));
        return;
      }
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {rejecting ? (
        <>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (shown to the applicant)"
            className="w-64 rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 text-sm"
          />
          <button
            disabled={busy || !reason.trim()}
            onClick={() => send("reject", { reason: reason.trim() })}
            className="rounded-md bg-rose-500/80 px-3 py-1.5 text-sm font-semibold disabled:opacity-50"
          >
            Reject
          </button>
          <button disabled={busy} onClick={() => setRejecting(false)} className="rounded-md px-2 py-1.5 text-sm text-zinc-400">
            Cancel
          </button>
        </>
      ) : (
        <>
          <button disabled={busy} onClick={() => send("approve")} className="rounded-md bg-emerald-500/80 px-3 py-1.5 text-sm font-semibold disabled:opacity-50">
            Approve (trial)
          </button>
          <button disabled={busy} onClick={() => setRejecting(true)} className="rounded-md border border-white/15 px-3 py-1.5 text-sm">
            Reject…
          </button>
        </>
      )}
      {error ? <p role="alert" className="w-full text-xs text-rose-300">{error}</p> : null}
    </div>
  );
}
