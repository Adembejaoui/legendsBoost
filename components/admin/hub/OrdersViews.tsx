import { Link } from "@/i18n/navigation";
import prisma from "@/lib/prisma";
import type { Prisma } from "@/app/generated/prisma/client";
import { liveOrdersBoard, type BoardTone } from "@/lib/admin/directory";
import { getGame } from "@/lib/catalog/games";
import { getServiceTemplate } from "@/lib/catalog/service-templates";
import { formatStatusLabel } from "@/lib/orders/status-display";
import { AutoRefresh } from "@/components/admin/Phase9Controls";
import { shortId } from "./QueueSection";

const TONE: Record<BoardTone, string> = {
  ok: "border-emerald-500/30 bg-emerald-500/5",
  warn: "border-amber-400/40 bg-amber-400/10",
  alert: "border-rose-500/50 bg-rose-500/10",
  idle: "border-white/10 bg-white/5",
};
const COLUMNS = [
  { status: "PENDING", title: "Waiting in the pool", hint: "amber after 30 min, red after 2 h" },
  { status: "CLAIMED", title: "Taken, not started", hint: "amber after 30 min, red after 60 min" },
  { status: "IN_PROGRESS", title: "Processing", hint: "red when inactive (no games or messages)" },
  { status: "PAUSED", title: "Paused by the customer", hint: "" },
];

function age(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  if (minutes < 48 * 60) return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
  return `${Math.floor(minutes / 1440)} days`;
}

/** Paid orders that are not finished, by state, coloured by how long they have waited. Refreshes every 30 s. */
export async function LiveBoard() {
  const rows = await liveOrdersBoard();
  return (
    <section className="space-y-3">
      <AutoRefresh seconds={30} />
      <div>
        <h2 className="text-base font-semibold">Live orders</h2>
        <p className="text-xs text-zinc-500">Paid orders that are not finished. Updates every 30 seconds.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((c) => {
          const items = rows.filter((r) => r.status === c.status);
          return (
            <div key={c.status} className="space-y-2">
              <h3 className="text-sm font-semibold">
                {c.title} <span className="text-zinc-500">({items.length})</span>
              </h3>
              {c.hint ? <p className="text-[11px] text-zinc-500">{c.hint}</p> : null}
              {items.length === 0 ? <p className="text-xs text-zinc-600">None.</p> : null}
              {items.map((o) => (
                <Link key={o.id} href={`/dashboard/${o.id}`} className={`block rounded-lg border p-3 text-xs transition hover:border-white/40 ${TONE[o.tone]}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-zinc-300">{shortId(o.id)}</span>
                    <span className="font-semibold">{age(o.minutes)}</span>
                  </div>
                  <div className="mt-1 text-zinc-300">
                    {getGame(o.gameSlug)?.name ?? o.gameSlug} · {o.serviceSlug}
                    {o.isPriority ? <span className="ms-1 text-[#e3c98f]">priority</span> : null}
                  </div>
                  <div className="mt-1 text-zinc-500">
                    {o.customer ?? "Customer"}
                    {o.booster ? ` → ${o.booster}` : ""} · {o.note}
                  </div>
                </Link>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}

const STATUSES = ["PENDING", "CLAIMED", "IN_PROGRESS", "PAUSED", "AWAITING_CONFIRMATION", "COMPLETED", "CANCELLED", "DRAFT"] as const;
/** Admin names for each status (the customer labels merge some of them). */
const STATUS_LABEL: Record<(typeof STATUSES)[number], string> = {
  PENDING: "In the pool",
  CLAIMED: "Taken, not started",
  IN_PROGRESS: "In progress",
  PAUSED: "Paused",
  AWAITING_CONFIRMATION: "Awaiting confirmation",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  DRAFT: "Draft (abandoned)",
};
const th = "px-2 py-1.5 text-start text-xs font-medium text-zinc-400";
const td = "px-2 py-1.5 align-top";

/** Every order: search by order number, customer or booster (name or email), filter by status. Latest 50. */
export async function OrderSearch({ q, status }: { q?: string; status?: string }) {
  const term = q?.trim().replace(/^#/, "") ?? "";
  const where: Prisma.OrderWhereInput = {};
  if (status && (STATUSES as readonly string[]).includes(status)) where.status = status as (typeof STATUSES)[number];
  if (term) {
    where.OR = [
      { id: { contains: term.toLowerCase() } },
      { user: { OR: [{ name: { contains: term, mode: "insensitive" } }, { email: { contains: term, mode: "insensitive" } }] } },
      {
        assignments: {
          some: { booster: { OR: [{ name: { contains: term, mode: "insensitive" } }, { email: { contains: term, mode: "insensitive" } }] } },
        },
      },
    ];
  }
  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      status: true,
      gameSlug: true,
      serviceSlug: true,
      price: true,
      currency: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
      assignments: { orderBy: { assignedAt: "desc" }, take: 1, select: { booster: { select: { name: true, email: true } } } },
    },
  });

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-base font-semibold">All orders</h2>
        <p className="text-xs text-zinc-500">Search by order number, customer or booster. Shows the latest 50 matches.</p>
      </div>
      <form className="flex flex-wrap gap-2" action="/dashboard/admin">
        <input type="hidden" name="tab" value="orders" />
        <input type="hidden" name="view" value="all" />
        <input name="q" defaultValue={q ?? ""} placeholder="Order #, customer or booster" className="w-72 rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 text-sm" />
        <select name="status" defaultValue={status ?? ""} className="rounded-md border border-white/10 bg-black/30 px-2.5 py-1.5 text-sm">
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-md bg-white/10 px-3 py-1.5 text-sm">
          Search
        </button>
      </form>
      {orders.length === 0 ? (
        <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-sm text-zinc-500">No orders found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className={th}>Order</th>
                <th className={th}>Service</th>
                <th className={th}>Customer</th>
                <th className={th}>Booster</th>
                <th className={th}>Status</th>
                <th className={th}>Price</th>
                <th className={th}>Created</th>
                <th className={th}></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const b = o.assignments[0]?.booster;
                return (
                  <tr key={o.id} className="border-t border-white/5">
                    <td className={`${td} font-mono`}>
                      <Link href={`/dashboard/${o.id}`} className="text-violet-300 hover:underline">
                        {shortId(o.id)}
                      </Link>
                    </td>
                    <td className={td}>
                      {getGame(o.gameSlug)?.name ?? o.gameSlug} · {getServiceTemplate(o.serviceSlug)?.title ?? o.serviceSlug}
                    </td>
                    <td className={td}>{o.user.name ?? o.user.email ?? "—"}</td>
                    <td className={td}>{b ? (b.name ?? b.email) : "—"}</td>
                    <td className={td}>{STATUS_LABEL[o.status as (typeof STATUSES)[number]] ?? formatStatusLabel(o.status)}</td>
                    <td className={td}>{o.price ? `${o.price.toString()} ${o.currency ?? ""}` : "—"}</td>
                    <td className={`${td} text-zinc-400`}>{o.createdAt.toISOString().slice(0, 10)}</td>
                    <td className={td}>
                      <Link href={`/dashboard/admin/orders/${o.id}`} className="text-xs text-zinc-400 hover:text-white hover:underline">
                        Admin actions
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
