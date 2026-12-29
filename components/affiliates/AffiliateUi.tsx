import { formatMoney } from "@/lib/money";
import type { affiliateBalances, affiliateCommissions } from "@/lib/affiliates/dashboard";

export const card = "rounded-xl border border-white/10 bg-white/5 p-5";
const th = "px-3 py-2 text-start text-xs font-medium text-zinc-400";
const td = "px-3 py-2.5 align-top";
export const shortDay = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function PageTitle({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      {children ? <p className="mt-1 max-w-2xl text-sm text-zinc-400">{children}</p> : null}
    </div>
  );
}

export function Tile({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className={card}>
      <p className="text-sm text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-white">{value}</p>
      {note ? <p className="mt-1 text-xs text-zinc-400">{note}</p> : null}
    </div>
  );
}

/** Ready, locked and paid commission: one row of tiles per currency. */
export function BalanceTiles({ balances, holdDays }: { balances: Awaited<ReturnType<typeof affiliateBalances>>; holdDays: number }) {
  if (balances.length === 0)
    return <p className={`${card} text-sm text-zinc-300`}>No commission yet. It appears here when an order you brought is completed.</p>;
  return (
    <div className="space-y-3">
      {balances.map((b) => (
        <div key={b.currency} className="grid gap-3 sm:grid-cols-3">
          <Tile
            label="Ready to be paid"
            value={formatMoney(b.available, b.currency)}
            note={
              b.debt > 0
                ? `${formatMoney(b.debt, b.currency)} from refunds comes off your next commission`
                : b.available >= b.minPayout && b.available > 0
                  ? "We will send this to you"
                  : `Paid from ${formatMoney(b.minPayout, b.currency)}`
            }
          />
          <Tile label="Locked" value={formatMoney(b.pending, b.currency)} note={`For ${holdDays} days after each order is completed`} />
          <Tile label="Paid to you" value={formatMoney(b.paid, b.currency)} />
        </div>
      ))}
    </div>
  );
}

export function CommissionTable({ rows }: { rows: Awaited<ReturnType<typeof affiliateCommissions>>["rows"] }) {
  if (rows.length === 0) return <p className="text-sm text-zinc-400">Nothing yet.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[560px] text-sm text-white">
        <thead>
          <tr>
            <th className={th}>Date</th>
            <th className={th}>Service</th>
            <th className={th}>Customer paid</th>
            <th className={th}>Status</th>
            <th className={`${th} text-end`}>Commission</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((r) => (
            <tr key={r.id}>
              <td className={`${td} whitespace-nowrap text-zinc-400`}>{shortDay(r.createdAt)}</td>
              <td className={`${td} capitalize`}>{r.service.replaceAll("-", " ")}</td>
              <td className={`${td} tabular-nums text-zinc-300`}>
                {r.kind === "EARN" ? `${formatMoney(r.baseAmount ?? 0, r.currency)} × ${(r.rateBps ?? 0) / 100}%` : "—"}
              </td>
              <td className={td}>
                {r.kind === "REVERSE" ? (
                  <span className="text-rose-300">Taken back</span>
                ) : r.lockedUntil ? (
                  <span className="text-amber-200">Locked until {shortDay(r.lockedUntil)}</span>
                ) : (
                  <span className="text-emerald-300">Unlocked</span>
                )}
              </td>
              <td className={`${td} text-end font-medium tabular-nums`}>{formatMoney(r.amount, r.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
