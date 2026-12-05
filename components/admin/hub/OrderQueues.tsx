import { Link } from "@/i18n/navigation";
import prisma from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { getGame } from "@/lib/catalog/games";
import { getServiceTemplate } from "@/lib/catalog/service-templates";
import { listDraftOrders } from "@/lib/orders/draft-admin.service";
import { CancellationDecision } from "@/components/admin/CancellationDecision";
import { BoosterChangeDecision } from "@/components/admin/BoosterChangeDecision";
import { CompletionCard } from "@/components/admin/CompletionCard";
import { QueueSection, shortId, utc } from "./QueueSection";

const item = "space-y-3 rounded-lg border border-white/10 bg-white/5 p-4";

/** Completions with proof: customer-reported problems first. Decided with Mark Completed or Send back. */
export async function CompletionsSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const requests = await prisma.orderCompletionRequest.findMany({
    where: { status: { in: ["DISPUTED", "PENDING"] } },
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
    include: {
      proofs: { select: { id: true }, orderBy: { createdAt: "asc" } },
      order: { select: { id: true, gameSlug: true, serviceSlug: true, user: { select: { name: true } } } },
    },
  });
  const boosters = await prisma.user.findMany({
    where: { id: { in: [...new Set(requests.map((r) => r.boosterId))] } },
    select: { id: true, name: true },
  });
  const boosterName = new Map(boosters.map((b) => [b.id, b.name ?? "Booster"]));
  return (
    <QueueSection
      title="Completions to check"
      count={requests.length}
      hideEmpty={hideEmpty}
      empty="Nothing to review."
      hint="Check the screenshots, then Mark Completed (the booster's payout becomes available) or send it back with a note. Problems reported by the customer come first."
    >
      {requests.map((r) => (
        <CompletionCard key={r.id} r={r} boosterName={boosterName.get(r.boosterId) ?? "—"} />
      ))}
    </QueueSection>
  );
}

/** Customer cancellation requests: approve with a refund amount, or reject. */
export async function CancellationsSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const requests = await prisma.orderCancellationRequest.findMany({
    where: { status: "REQUESTED" },
    orderBy: { createdAt: "asc" },
    include: {
      order: {
        select: {
          id: true,
          status: true,
          gameSlug: true,
          serviceSlug: true,
          user: { select: { name: true } },
          pricingSnapshot: { select: { totalAmount: true, currency: true } },
          assignments: { select: { startedAt: true, status: true } },
          _count: { select: { matches: true } },
        },
      },
    },
  });
  return (
    <QueueSection
      title="Cancellation requests"
      count={requests.length}
      hideEmpty={hideEmpty}
      empty="No open requests."
      hint="Approving cancels the order (the booster loses access) and refunds the amount you set: the full price if no work started, otherwise the part not yet done."
    >
      {requests.map((r) => {
        const snap = r.order.pricingSnapshot;
        const started = r.order.assignments.some((a) => a.startedAt) || r.order._count.matches > 0;
        return (
          <div key={r.id} className={item}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <Link href={`/dashboard/${r.order.id}`} className="font-semibold hover:underline">
                  {getGame(r.order.gameSlug)?.name ?? r.order.gameSlug} · {r.order.serviceSlug} · {shortId(r.order.id)}
                </Link>
                <p className="text-xs text-zinc-400">
                  {r.order.user.name ?? "Customer"} · requested {utc(r.createdAt)} · order {r.order.status}
                  {started ? " · work started" : " · no work started"}
                </p>
              </div>
              <div className="text-end text-sm">
                <p className="text-zinc-400">Paid</p>
                <p className="font-semibold">{snap ? formatMoney(snap.totalAmount, snap.currency) : "—"}</p>
              </div>
            </div>
            <p className="whitespace-pre-wrap rounded-md bg-black/20 p-3 text-sm text-zinc-200">{r.reason}</p>
            {snap ? (
              <CancellationDecision requestId={r.id} paid={snap.totalAmount} currency={snap.currency} suggestedRefund={started ? null : snap.totalAmount} />
            ) : (
              <p className="text-xs text-amber-300">This order has no price snapshot; refund it manually from Finance.</p>
            )}
          </div>
        );
      })}
    </QueueSection>
  );
}

/** Customers asking for a different booster. */
export async function BoosterChangesSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const requests = await prisma.orderBoosterChangeRequest.findMany({
    where: { status: "REQUESTED" },
    orderBy: { createdAt: "asc" },
    include: { order: { select: { id: true, status: true, gameSlug: true, serviceSlug: true, user: { select: { name: true } } } } },
  });
  const boosters = await prisma.user.findMany({ where: { id: { in: requests.map((r) => r.boosterId) } }, select: { id: true, name: true, email: true } });
  const boosterName = (id: string) => {
    const b = boosters.find((x) => x.id === id);
    return b?.name ?? b?.email ?? "Booster";
  };
  return (
    <QueueSection
      title="Customer asks for a different booster"
      count={requests.length}
      hideEmpty={hideEmpty}
      empty="No open requests."
      hint="The booster keeps the order until you decide. Approving puts the order back on the marketplace (that booster can never take it again); rejecting shows your note to the customer."
    >
      {requests.map((r) => (
        <div key={r.id} className={item}>
          <div>
            <Link href={`/dashboard/${r.order.id}`} className="font-semibold hover:underline">
              {getGame(r.order.gameSlug)?.name ?? r.order.gameSlug} · {r.order.serviceSlug} · {shortId(r.order.id)}
            </Link>
            <p className="text-xs text-zinc-400">
              {r.order.user.name ?? "Customer"} · booster {boosterName(r.boosterId)} · requested {utc(r.createdAt)} · order {r.order.status}
            </p>
          </div>
          <p className="whitespace-pre-wrap rounded-md bg-black/20 p-3 text-sm text-zinc-200">{r.reason}</p>
          <BoosterChangeDecision requestId={r.id} />
        </div>
      ))}
    </QueueSection>
  );
}

/** Orders a booster abandoned: held as drafts, invisible to boosters until republished. */
export async function DraftOrdersSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const drafts = await listDraftOrders();
  return (
    <QueueSection
      title="Abandoned orders (drafts)"
      count={drafts.length}
      hideEmpty={hideEmpty}
      empty="No draft orders."
      hint="Boosters cannot see these until you review and republish them."
    >
      {drafts.map((d) => (
        <div key={d.id} className="flex flex-wrap items-start gap-3 rounded-lg border border-white/10 bg-white/5 p-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              {getServiceTemplate(d.serviceSlug)?.title ?? d.serviceSlug} <span className="text-zinc-500">{shortId(d.id)}</span>
            </p>
            <p className="text-xs text-zinc-500">
              {getGame(d.gameSlug)?.name ?? d.gameSlug} · {d.customer.name ?? d.customer.email}
              {d.abandonedAt ? ` · abandoned ${utc(new Date(d.abandonedAt))}` : ""}
            </p>
            {d.abandonReason ? <p className="mt-2 line-clamp-2 text-sm text-zinc-300">&ldquo;{d.abandonReason}&rdquo;</p> : null}
          </div>
          <div className="flex gap-2">
            <Link href={`/dashboard/${d.id}`} className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-zinc-300 hover:bg-white/5">
              Order page
            </Link>
            <Link href={`/dashboard/admin/orders/${d.id}`} className="rounded-lg bg-[#C8AA6E] px-3 py-1.5 text-sm font-semibold text-[#0A0E14] hover:bg-[#d8bc85]">
              Review &amp; republish
            </Link>
          </div>
        </div>
      ))}
    </QueueSection>
  );
}
