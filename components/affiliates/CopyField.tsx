"use client";

import { useState } from "react";

/** A value to share, with a copy button. */
export function CopyField({ label, value, note }: { label: string; value: string; note?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  }
  return (
    <div>
      <p className="text-sm text-zinc-400">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <code className="min-w-0 flex-1 select-all break-all rounded-md border border-white/10 bg-black/30 px-3 py-2 text-sm text-white">{value}</code>
        <button type="button" onClick={() => void copy()} aria-label={`Copy: ${label}`} className="shrink-0 rounded-md bg-violet-500 px-3 py-2 text-sm font-semibold text-white hover:bg-violet-400">
          <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}</span>
        </button>
      </div>
      {note ? <p className="mt-1 text-xs text-zinc-400">{note}</p> : null}
    </div>
  );
}
