import type { ReactNode } from "react";

/**
 * One list on the admin dashboard. In the To do tab (`hideEmpty`) an empty
 * list is left out; in the other tabs it shows `empty`.
 */
export function QueueSection({
  title,
  count,
  hint,
  hideEmpty,
  empty = "None.",
  actions,
  children,
}: {
  title: string;
  count?: number;
  hint?: ReactNode;
  hideEmpty?: boolean;
  empty?: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  if (hideEmpty && count === 0) return null;
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">
            {title}
            {count !== undefined ? <span className="ms-1.5 text-zinc-500">({count})</span> : null}
          </h2>
          {hint ? <p className="text-xs text-zinc-500">{hint}</p> : null}
        </div>
        {actions}
      </div>
      {count === 0 ? <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-zinc-500">{empty}</p> : children}
    </section>
  );
}

export const shortId = (id: string) => `#${id.slice(-8).toUpperCase()}`;
export const utc = (d: Date) => `${d.toISOString().slice(0, 16).replace("T", " ")} UTC`;
