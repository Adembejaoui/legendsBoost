import prisma from "@/lib/prisma";
import { Link } from "@/i18n/navigation";
import { formatStatusLabel } from "@/lib/orders/status-display";
import { CompletionCard } from "@/components/admin/CompletionCard";
import { BoosterChangeDecision } from "@/components/admin/BoosterChangeDecision";

/**
 * Admin decisions waiting on one order: the customer's booster change
 * request and the completion with proof. Shown on the admin order page and,
 * for admins, on top of the shared order page (`compact`: only when
 * something waits).
 */
export async function AdminOrderActions({ orderId, status, compact }: { orderId: string; status: string; compact?: boolean }) {
  const [heldAssignment, changeRequest, completion] = await Promise.all([
    prisma.orderBoosterAssignment.findFirst({
      where: { orderId, status: { in: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "PAUSED", "SUBMITTED"] } },
      select: { boosterId: true, status: true, assignedAt: true },
    }),
    prisma.orderBoosterChangeRequest.findFirst({ where: { orderId, status: "REQUESTED" } }),
    prisma.orderCompletionRequest.findFirst({
      where: { orderId, status: { in: ["PENDING", "DISPUTED"] } },
      include: {
        proofs: { select: { id: true }, orderBy: { createdAt: "asc" } },
        order: { select: { id: true, gameSlug: true, serviceSlug: true, user: { select: { name: true } } } },
      },
    }),
  ]);
  if (compact && !changeRequest && !completion) return null;
  const boosterIds = [heldAssignment?.boosterId, completion?.boosterId].filter((x): x is string => !!x);
  const boosters = await prisma.user.findMany({ where: { id: { in: boosterIds } }, select: { id: true, name: true, email: true } });
  const nameOf = (id?: string | null) => {
    const b = boosters.find((x) => x.id === id);
    return b?.name ?? b?.email ?? "—";
  };

  return (
    <section aria-label="Order actions" className="space-y-3 rounded-xl border border-white/[0.07] bg-[#11131a] p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">{compact ? "Waiting for your decision" : "Order actions"}</h2>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold">{formatStatusLabel(status as never)}</span>
          {compact ? (
            <Link href={`/dashboard/admin/orders/${orderId}`} className="text-xs text-zinc-400 hover:text-white hover:underline">
              All admin actions
            </Link>
          ) : null}
        </div>
      </div>
      <p className="text-sm text-zinc-300">
        Booster: <span className="font-semibold text-white">{heldAssignment ? nameOf(heldAssignment.boosterId) : "none"}</span>
        {heldAssignment ? <span className="text-zinc-500"> · since {heldAssignment.assignedAt.toISOString().slice(0, 16).replace("T", " ")} UTC</span> : null}
      </p>
      {changeRequest ? (
        <div className="space-y-2 rounded-lg border border-violet-400/30 bg-violet-500/[0.06] p-3">
          <p className="text-[11px] uppercase tracking-[0.14em] text-violet-300">Customer asks for a different booster</p>
          <p className="whitespace-pre-wrap text-sm text-zinc-200">{changeRequest.reason}</p>
          <BoosterChangeDecision requestId={changeRequest.id} />
        </div>
      ) : null}
      {completion ? <CompletionCard r={completion} boosterName={nameOf(completion.boosterId)} showTitle={false} /> : null}
      {!changeRequest && !completion ? <p className="text-xs text-zinc-500">Nothing waiting for a decision on this order.</p> : null}
    </section>
  );
}
