import { cache } from "react";
import { Link } from "@/i18n/navigation";
import prisma from "@/lib/prisma";
import { adminFinanceSummary, adminFinanceWorkQueue } from "@/lib/finance/queries";
import { EARNING_RELEASE_POLICY } from "@/lib/finance/earnings";
import { formatMoney } from "@/lib/money";
import { progressByAssignment, suggestSplit } from "@/lib/finance/split-suggestion";
import { paymentsNeedingReview } from "@/lib/admin/hub";
import { RevealPayoutMethod } from "@/components/finance/PayoutMethodCard";
import {
  AllocateEarningForm, ApproveEarningButton, OutboxButtons, PayoutActions, RefundForm, RetryEventButton,
} from "@/components/finance/FinanceActions";
import { QueueSection, shortId } from "./QueueSection";

/** One load per request, shared by the sections below. */
const workQueue = cache(adminFinanceWorkQueue);

const th = "px-3 py-2 text-start text-xs font-medium uppercase tracking-wide text-zinc-400";
const td = "px-3 py-2 align-top";
const card = "rounded-lg border border-white/10 bg-white/5 p-4";

function money(map: Record<string, number>) {
  const e = Object.entries(map).filter(([, v]) => v !== 0);
  return e.length ? e.map(([c, v]) => formatMoney(v, c)).join(" · ") : "—";
}
const neg = (m: Record<string, number>) => Object.fromEntries(Object.entries(m).map(([c, v]) => [c, -v]));
const orderLink = (id: string) => (
  <Link className="underline" href={`/dashboard/${id}`}>
    {shortId(id)}
  </Link>
);

/** Ledger totals (from the immutable ledger, per currency). */
export async function FinanceTiles() {
  const s = await adminFinanceSummary();
  const tiles: [string, string][] = [
    ["Customer payments", money(s.customerPayments)],
    ["Refunds", money(neg(s.refunds))],
    ["Platform commission (net)", money(s.platformCommission)],
    ["Stripe fees (platform cost)", money(s.stripeFees)],
    ["Booster share not yet allocated", money(s.unallocatedBoosterShare)],
    ["Outstanding booster liabilities", money(s.outstandingBoosterLiabilities)],
    ["Manual payouts", money(s.boosterPayouts)],
    ["Dispute losses", money(neg(s.disputeLosses))],
    ["Earnings pending release", money(s.earnings.pending)],
    ["Earnings available", money(s.earnings.available)],
    ["Earnings on hold", money(s.earnings.onHold)],
    [
      "Payments",
      `${s.payments.SUCCEEDED ?? 0} succeeded · ${s.payments.FAILED ?? 0} failed · ${(s.payments.OPEN ?? 0) + (s.payments.PROCESSING ?? 0)} open`,
    ],
  ];
  return (
    <section className="space-y-2">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([label, value]) => (
          <div key={label} className={card}>
            <div className="text-xs text-zinc-400">{label}</div>
            <div className="mt-1 text-sm font-semibold">{value}</div>
          </div>
        ))}
      </div>
      <p className="text-xs text-zinc-500">
        All figures come from the immutable ledger, per currency. Release policy: {EARNING_RELEASE_POLICY.mode.replace(/_/g, " ").toLowerCase()}; the order must
        be completed, with no open dispute and no pending refund.
      </p>
    </section>
  );
}

/** Money received but not applied to an order (never published): usually refunded. */
export async function PaymentsToReviewSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const rows = await paymentsNeedingReview();
  return (
    <QueueSection
      title="Payments needing review"
      count={rows.length}
      hideEmpty={hideEmpty}
      hint="Money was received but not applied to the order (never published). Usually refund it."
    >
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className={th}>Order</th>
            <th className={th}>Reason</th>
            <th className={th}>Received</th>
            <th className={th}>Refund</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.id} className="border-t border-white/5">
              <td className={td}>{orderLink(p.orderId)}</td>
              <td className={td}>{p.reviewReason}</td>
              <td className={td}>
                {p.amountReceived != null ? formatMoney(p.amountReceived, p.currency) : "—"} (refunded {formatMoney(p.amountRefunded, p.currency)})
              </td>
              <td className={td}>
                {p.stripePaymentIntentId ? (
                  <RefundForm orderId={p.orderId} paymentId={p.id} maxAmount={(p.amountReceived ?? 0) - p.amountRefunded} currency={p.currency} />
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </QueueSection>
  );
}

/** Orders several boosters worked on: split the booster share by hand (a suggestion by progress is pre-filled). */
export async function EarningsToSplitSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const { earningsToReview } = await workQueue();
  const suggestions = new Map<string, { basis: string; amounts: Record<string, number> }>();
  for (const e of earningsToReview) {
    const progress = await progressByAssignment(e.orderId, e.order.assignments);
    const split = progress ? suggestSplit(e.grossAmount - e.reversedAmount, progress.entries) : null;
    if (progress && split) {
      suggestions.set(e.id, {
        basis: progress.basis === "rank" ? "rank progress made while each booster held the order" : "wins each booster played",
        amounts: Object.fromEntries(split.map((x) => [x.id, x.amount])),
      });
    }
  }
  return (
    <QueueSection
      title="Earnings to split between boosters"
      count={earningsToReview.length}
      hideEmpty={hideEmpty}
      hint="Several boosters worked on these orders; contribution is not objectively known, so nothing was awarded automatically."
    >
      {earningsToReview.map((e) => (
        <div key={e.id} className="rounded-lg border border-white/10 bg-white/5 p-3">
          <div className="mb-2 text-sm">
            Order {orderLink(e.orderId)} · {formatMoney(e.grossAmount - e.reversedAmount, e.currency)} to allocate
          </div>
          <AllocateEarningForm
            earningId={e.id}
            netAmount={e.grossAmount - e.reversedAmount}
            suggestion={suggestions.get(e.id) ?? null}
            assignments={e.order.assignments.map((a) => ({
              id: a.id,
              label: `${a.booster.name ?? a.booster.id} · ${a.status}${a.endReason ? ` (${a.endReason.slice(0, 40)})` : ""}`,
            }))}
          />
        </div>
      ))}
    </QueueSection>
  );
}

/** Booster earnings waiting for manual release. In To do (`readyOnly`) only those whose order is completed. */
export async function EarningsToReleaseSection({ hideEmpty, readyOnly }: { hideEmpty?: boolean; readyOnly?: boolean }) {
  const rows = await prisma.boosterEarning.findMany({
    where: { status: "PENDING", ...(readyOnly ? { order: { status: "COMPLETED" } } : {}) },
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: { booster: { select: { name: true } }, order: { select: { status: true } } },
  });
  return (
    <QueueSection
      title={readyOnly ? "Earnings ready to release" : "Earnings awaiting release"}
      count={rows.length}
      hideEmpty={hideEmpty}
      hint="Releasing makes the amount available for the booster's next payout."
    >
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className={th}>Order</th>
            <th className={th}>Booster</th>
            <th className={th}>Amount</th>
            <th className={th}>Order status</th>
            <th className={th}></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((e) => (
            <tr key={e.id} className="border-t border-white/5">
              <td className={td}>{orderLink(e.orderId)}</td>
              <td className={td}>{e.booster?.name ?? e.boosterId}</td>
              <td className={td}>{formatMoney(e.grossAmount - e.reversedAmount, e.currency)}</td>
              <td className={td}>{e.order.status}</td>
              <td className={td}>
                <ApproveEarningButton earningId={e.id} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </QueueSection>
  );
}

/** Payout requests from boosters (requested, approved or processing). */
export async function PayoutRequestsSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const { payoutRequests } = await workQueue();
  return (
    <QueueSection title="Payout requests" count={payoutRequests.length} hideEmpty={hideEmpty}>
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className={th}>Booster</th>
            <th className={th}>Amount</th>
            <th className={th}>Pay to</th>
            <th className={th}>Status</th>
            <th className={th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {payoutRequests.map((p) => (
            <tr key={p.id} className="border-t border-white/5">
              <td className={td}>
                <Link href={`/dashboard/admin/boosters/${p.booster.id}`} className="hover:underline">
                  {p.booster.name ?? p.booster.email}
                </Link>
              </td>
              <td className={td}>
                {formatMoney(p.amount, p.currency)}
                {p.finesDeducted > 0 ? <div className="text-xs text-zinc-500">after {formatMoney(p.finesDeducted, p.currency)} fines</div> : null}
              </td>
              <td className={td}>
                <RevealPayoutMethod url={`/api/admin/finance/payouts/${p.id}/method`} hint={p.methodHint} />
              </td>
              <td className={td}>{p.status}</td>
              <td className={td}>
                <PayoutActions payoutId={p.id} status={p.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </QueueSection>
  );
}

/** Open Stripe disputes (answered in the Stripe Dashboard). */
export async function DisputesSection() {
  const { openDisputes } = await workQueue();
  return (
    <QueueSection title="Open disputes" count={openDisputes.length} empty="None. Respond to disputes in the Stripe Dashboard.">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className={th}>Order</th>
            <th className={th}>Amount</th>
            <th className={th}>Reason</th>
            <th className={th}>Stripe status</th>
            <th className={th}>Evidence due</th>
          </tr>
        </thead>
        <tbody>
          {openDisputes.map((d) => (
            <tr key={d.id} className="border-t border-white/5">
              <td className={td}>{orderLink(d.orderId)}</td>
              <td className={td}>{formatMoney(d.amount, d.currency)}</td>
              <td className={td}>{d.reason ?? "—"}</td>
              <td className={td}>{d.stripeStatus}</td>
              <td className={td}>{d.evidenceDueBy ? d.evidenceDueBy.toISOString().slice(0, 10) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </QueueSection>
  );
}

/** The latest 50 payments, with a refund form on each successful one. */
export async function RecentPaymentsSection() {
  const { recentPayments, pendingRefunds } = await workQueue();
  return (
    <QueueSection title="Recent payments" hint="Refund a successful payment fully or in part from its row.">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className={th}>Order</th>
            <th className={th}>Attempt</th>
            <th className={th}>Status</th>
            <th className={th}>Amount</th>
            <th className={th}>Refund</th>
          </tr>
        </thead>
        <tbody>
          {recentPayments.map((p) => (
            <tr key={p.id} className="border-t border-white/5">
              <td className={td}>{orderLink(p.orderId)}</td>
              <td className={td}>#{p.attemptNumber}</td>
              <td className={td}>
                {p.status}
                {p.failureCode ? <span className="ms-1 text-xs text-zinc-500">({p.failureCode})</span> : null}
              </td>
              <td className={td}>
                {formatMoney(p.amount, p.currency)}
                {p.amountRefunded ? <span className="ms-1 text-xs text-zinc-500">refunded {formatMoney(p.amountRefunded, p.currency)}</span> : null}
              </td>
              <td className={td}>
                {p.status === "SUCCEEDED" && !p.reviewReason && p.stripePaymentIntentId && (p.amountReceived ?? p.amount) > p.amountRefunded ? (
                  <RefundForm orderId={p.orderId} paymentId={p.id} maxAmount={(p.amountReceived ?? p.amount) - p.amountRefunded} currency={p.currency} />
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {pendingRefunds.length ? <p className="text-xs text-amber-300">{pendingRefunds.length} refund(s) pending or failed; see the ledger.</p> : null}
    </QueueSection>
  );
}

/** Failed Stripe webhook events and failed side effects (outbox), with retry. */
export async function ProcessingProblemsSection() {
  const { failedEvents, failedOutbox } = await workQueue();
  return (
    <QueueSection title="Processing problems">
      <div className="flex items-center gap-3 text-sm">
        <span>Failed side effects: {failedOutbox.length}</span>
        <OutboxButtons />
      </div>
      {failedEvents.length ? (
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className={th}>Stripe event</th>
              <th className={th}>Type</th>
              <th className={th}>Attempts</th>
              <th className={th}>Error</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody>
            {failedEvents.map((e) => (
              <tr key={e.id} className="border-t border-white/5">
                <td className={`${td} font-mono text-xs`}>{e.stripeEventId}</td>
                <td className={td}>{e.type}</td>
                <td className={td}>{e.attempts}</td>
                <td className={`${td} text-xs text-zinc-400`}>{e.lastError}</td>
                <td className={td}>
                  <RetryEventButton eventId={e.id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-zinc-500">No failed webhook events.</p>
      )}
    </QueueSection>
  );
}
