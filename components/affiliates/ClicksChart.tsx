"use client";

import { useState } from "react";

const label = (day: string) => new Date(day).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** Clicks per day: one bar a day, the value on hover, focus or tap; the same numbers as a table below. */
export function ClicksChart({ days }: { days: { day: string; clicks: number }[] }) {
  const [on, setOn] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.clicks));
  const shown = on === null ? null : days[on];
  return (
    <div>
      <p className="h-5 text-sm text-zinc-300" aria-live="polite">
        {shown ? `${label(shown.day)}: ${shown.clicks} ${shown.clicks === 1 ? "click" : "clicks"}` : `Busiest day: ${Math.max(...days.map((d) => d.clicks))}`}
      </p>
      <div className="mt-2 flex h-36 items-end border-b border-white/15" onMouseLeave={() => setOn(null)}>
        {days.map((d, i) => (
          <button
            key={d.day}
            type="button"
            tabIndex={-1}
            aria-hidden
            onMouseEnter={() => setOn(i)}
            onClick={() => setOn(i)}
            className="flex h-full min-w-0 flex-1 cursor-default items-end px-px"
          >
            <span
              className={`mx-auto block w-full max-w-6 rounded-t ${on === null || on === i ? "bg-[#9085e9]" : "bg-[#9085e9]/45"}`}
              style={{ height: d.clicks === 0 ? 0 : `max(3px, ${(d.clicks / max) * 100}%)` }}
            />
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-zinc-400" aria-hidden>
        <span>{label(days[0].day)}</span>
        <span>{label(days[days.length - 1].day)}</span>
      </div>
      <details className="mt-3 text-sm text-zinc-300">
        <summary className="cursor-pointer text-xs text-zinc-400 hover:text-white">Show as a table</summary>
        <table className="mt-2 w-full max-w-xs">
          <thead>
            <tr className="text-xs text-zinc-400">
              <th className="py-1 text-start font-medium">Day</th>
              <th className="py-1 text-end font-medium">Clicks</th>
            </tr>
          </thead>
          <tbody>
            {[...days].reverse().map((d) => (
              <tr key={d.day} className="border-t border-white/5">
                <td className="py-1">{label(d.day)}</td>
                <td className="py-1 text-end tabular-nums">{d.clicks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
