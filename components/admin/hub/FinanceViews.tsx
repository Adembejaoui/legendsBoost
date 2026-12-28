import { Link } from "@/i18n/navigation";
import prisma from "@/lib/prisma";
import { listTransactions } from "@/lib/finance/queries";
import { formatMoney, toDecimalString } from "@/lib/money";
import { listCouponsWithUsage } from "@/lib/pricing/coupon-admin.service";
import { gameServices } from "@/lib/catalog/game-services";
import { getGame } from "@/lib/catalog/games";
import { cashbackSettings } from "@/lib/cashback/service";
import { getCheckoutConfig } from "@/lib/config/checkout-options";
import { getRankSystem } from "@/lib/catalog/rank-systems";
import { getOrderEligibility } from "@/lib/orders/order-eligibility";
import { getActiveCommissionPolicy } from "@/lib/pricing/service";
import { parseServicePriceRow, TEMPORARY_PRICE_NOTE_PREFIX } from "@/lib/pricing/price-config";
import { unitStepKeys } from "@/lib/pricing/units";
import { adminHref } from "@/lib/admin/hub";
import { CouponCreateForm, CouponToggle } from "@/components/finance/CouponsAdmin";
import { CashbackAdjustForm } from "@/components/finance/CashbackAdjustForm";
import { CommissionForm, ServicePriceForm, type PriceFormService } from "@/components/finance/PricingAdmin";

const card = "rounded-lg border border-white/10 bg-white/5 p-4";
const th = "px-3 py-2 text-start text-xs font-medium uppercase tracking-wide text-zinc-400";
const td = "px-3 py-2 align-top";

/** Read-only view of the immutable ledger, filtered by order or booster. */
export async function LedgerView({ orderId, boosterId, cursor }: { orderId?: string; boosterId?: string; cursor?: string }) {
  const { transactions, nextCursor } = await listTransactions({ orderId, boosterId, cursor });
  const href = (extra: Record<string, string>) => adminHref("finance", { view: "ledger", orderId, boosterId, ...extra });
  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-base font-semibold">Ledger transactions</h2>
        <p className="text-xs text-zinc-500">Append-only. Corrections appear as compensating entries, never as edits.</p>
      </div>
      <form className="flex flex-wrap gap-2 text-sm" action="/dashboard/admin">
        <input type="hidden" name="tab" value="finance" />
        <input type="hidden" name="view" value="ledger" />
        <input name="orderId" defaultValue={orderId} placeholder="Order id" className="rounded-md border border-white/10 bg-black/30 px-2 py-1" />
        <input name="boosterId" defaultValue={boosterId} placeholder="Booster id" className="rounded-md border border-white/10 bg-black/30 px-2 py-1" />
        <button className="rounded-md bg-white/10 px-3 py-1">Filter</button>
        {orderId || boosterId ? (
          <Link href={adminHref("finance", { view: "ledger" })} className="px-2 py-1 text-zinc-400 underline">
            Clear
          </Link>
        ) : null}
      </form>
      <div className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-200 text-sm">
          <thead className="bg-white/5">
            <tr>
              <th className={th}>When</th>
              <th className={th}>Type</th>
              <th className={th}>Account</th>
              <th className={th}>Amount</th>
              <th className={th}>Order</th>
              <th className={th}>Booster</th>
              <th className={th}>Reference</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id} className="border-t border-white/5">
                <td className={`${td} text-xs text-zinc-400`}>{t.createdAt.toISOString().replace("T", " ").slice(0, 19)}</td>
                <td className={td}>{t.type}</td>
                <td className={td}>{t.account}</td>
                <td className={`${td} ${t.amount < 0 ? "text-rose-300" : "text-emerald-300"}`}>{formatMoney(t.amount, t.currency)}</td>
                <td className={td}>
                  {t.orderId ? (
                    <Link className="underline" href={href({ orderId: t.orderId })}>
                      {t.orderId.slice(-8).toUpperCase()}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td className={td}>
                  {t.boosterId ? (
                    <Link className="underline" href={href({ boosterId: t.boosterId })}>
                      {t.boosterId.slice(-8)}
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td className={`${td} text-xs text-zinc-500`}>
                  {t.paymentId
                    ? `payment ${t.paymentId.slice(-6)}`
                    : t.refundId
                      ? `refund ${t.refundId.slice(-6)}`
                      : t.payoutId
                        ? `payout ${t.payoutId.slice(-6)}`
                        : t.disputeId
                          ? `dispute ${t.disputeId.slice(-6)}`
                          : ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {nextCursor ? (
        <Link href={href({ cursor: nextCursor })} className="inline-block text-sm underline">
          Older →
        </Link>
      ) : null}
    </section>
  );
}

/** Discount codes: create, see usage, switch on or off. */
export async function CouponsView() {
  const coupons = await listCouponsWithUsage();
  const services = gameServices.map((s) => ({
    gameSlug: s.gameSlug,
    serviceSlug: s.serviceSlug,
    label: `${getGame(s.gameSlug)?.name ?? s.gameSlug} · ${s.title ?? s.serviceSlug}`,
  }));
  const value = (c: (typeof coupons)[number]) => (c.type === "PERCENT" ? `${(c.percentBps ?? 0) / 100}%` : formatMoney(c.amount ?? 0, c.currency ?? "USD"));
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">Platform-funded: a code is capped at the platform fee of the order and never reduces what the booster earns.</p>
      <section className={card}>
        <h2 className="mb-3 font-semibold">New code</h2>
        <CouponCreateForm services={services} />
      </section>
      <section className={card}>
        <h2 className="mb-3 font-semibold">Codes</h2>
        {coupons.length === 0 ? (
          <p className="text-sm text-zinc-400">No codes yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className={th}>Code</th>
                  <th className={th}>Value</th>
                  <th className={th}>Rules</th>
                  <th className={th}>Paid uses</th>
                  <th className={th}>Discount given</th>
                  <th className={th}>Status</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {coupons.map((c) => (
                  <tr key={c.id}>
                    <td className={`${td} font-mono`}>{c.code}</td>
                    <td className={td}>{value(c)}</td>
                    <td className={`${td} text-xs text-zinc-400`}>
                      {[
                        c.maxRedemptions ? `max ${c.maxRedemptions} uses` : null,
                        `${c.perCustomerLimit}/customer`,
                        c.minSubtotal ? `min ${formatMoney(c.minSubtotal, c.currency ?? "USD")}` : null,
                        c.maxDiscount ? `cap ${formatMoney(c.maxDiscount, c.currency ?? "USD")}` : null,
                        c.serviceSlug ? `${c.gameSlug ?? ""} ${c.serviceSlug}`.trim() : c.gameSlug,
                        c.expiresAt ? `until ${c.expiresAt.toISOString().slice(0, 10)}` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </td>
                    <td className={td}>{c.paidUses}</td>
                    <td className={td}>{c.totalDiscount ? formatMoney(c.totalDiscount, c.currency ?? "USD") : "—"}</td>
                    <td className={td}>
                      <span className={c.active ? "text-emerald-400" : "text-zinc-500"}>{c.active ? "Active" : "Inactive"}</span>
                    </td>
                    <td className={td}>
                      <CouponToggle id={c.id} active={c.active} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

/** Cashback owed to customers (ledger), manual changes and recent activity. */
export async function CashbackView() {
  const [owed, byKind, recent, settings] = await Promise.all([
    prisma.financialTransaction.groupBy({ by: ["currency"], where: { account: "CUSTOMER_CREDIT" }, _sum: { amount: true } }),
    prisma.cashbackEntry.groupBy({ by: ["currency", "kind"], _sum: { amount: true } }),
    prisma.cashbackEntry.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, kind: true, amount: true, currency: true, orderId: true, note: true, createdAt: true, user: { select: { email: true } } },
    }),
    cashbackSettings(),
  ]);
  const total = (currency: string, kind: string) => byKind.find((r) => r.currency === currency && r.kind === kind)?._sum.amount ?? 0;
  const currencies = [...new Set([...owed.map((o) => o.currency), ...byKind.map((r) => r.currency)])].sort();
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">
        {settings.enabled ? "On" : "Off"} · {settings.rateBps / 100}% earned on completed orders · pays up to {settings.maxOrderBps / 100}% of an order · expires
        after {settings.expiryDays} days. Change these in{" "}
        <Link href={adminHref("more", { view: "settings" })} className="underline">
          Settings
        </Link>
        .
      </p>
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {currencies.length === 0 ? (
          <div className={card}>
            <p className="text-sm text-zinc-400">No cashback yet.</p>
          </div>
        ) : (
          currencies.map((c) => (
            <div key={c} className={card}>
              <p className="text-xs uppercase tracking-wide text-zinc-400">Owed to customers · {c}</p>
              <p className="mt-1 text-2xl font-bold">{formatMoney(owed.find((o) => o.currency === c)?._sum.amount ?? 0, c)}</p>
              <p className="mt-2 text-xs text-zinc-400">
                Earned {formatMoney(total(c, "EARN"), c)} · used {formatMoney(-total(c, "SPEND") - total(c, "RELEASE"), c)} · expired{" "}
                {formatMoney(-total(c, "EXPIRE"), c)}
              </p>
            </div>
          ))
        )}
      </section>
      <section className={card}>
        <h2 className="mb-1 text-sm font-semibold">Add or remove cashback</h2>
        <p className="mb-3 text-xs text-zinc-400">
          A positive amount adds credit (it expires like earned cashback); a negative amount removes it, up to the available balance. Recorded in the audit log.
        </p>
        <CashbackAdjustForm />
      </section>
      <section className="overflow-hidden rounded-lg border border-white/10">
        <h2 className="border-b border-white/10 px-3 py-2 text-sm font-semibold">Recent activity</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr>
                <th className={th}>Date</th>
                <th className={th}>Customer</th>
                <th className={th}>Kind</th>
                <th className={th}>Order</th>
                <th className={`${th} text-end`}>Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {recent.map((r) => (
                <tr key={r.id}>
                  <td className={`${td} whitespace-nowrap text-zinc-400`}>{r.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td>
                  <td className={td}>{r.user.email}</td>
                  <td className={td}>
                    {r.kind}
                    {r.note ? <span className="block text-xs text-zinc-500">{r.note}</span> : null}
                  </td>
                  <td className={`${td} font-mono text-xs`}>
                    {r.orderId ? (
                      <Link href={`/dashboard/${r.orderId}`} className="hover:underline">
                        #{r.orderId.slice(-8).toUpperCase()}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className={`${td} text-end tabular-nums ${r.amount > 0 ? "text-emerald-300" : ""}`}>{formatMoney(r.amount, r.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/** Commission and the price of every service (each save creates a new price version). */
export async function PricingView() {
  const [rows, policy, history] = await Promise.all([
    prisma.servicePrice.findMany({ where: { status: "ACTIVE" } }),
    getActiveCommissionPolicy(),
    prisma.commissionPolicy.findMany({ orderBy: { effectiveFrom: "desc" }, take: 10 }),
  ]);
  const active = new Map(rows.map((r) => [`${r.gameSlug}:${r.serviceSlug}`, parseServicePriceRow(r)]));
  // Notes are stored only in the creation audit row (no schema change).
  const audits = rows.length
    ? await prisma.financialAuditLog.findMany({
        where: { entityType: "servicePrice", action: "SERVICE_PRICE_CREATED", entityId: { in: rows.map((r) => r.id) } },
        select: { entityId: true, details: true },
      })
    : [];
  const temporaryIds = new Set(
    audits
      .filter((a) => {
        const note = (a.details as { input?: { note?: unknown } } | null)?.input?.note;
        return typeof note === "string" && note.startsWith(TEMPORARY_PRICE_NOTE_PREFIX);
      })
      .map((a) => a.entityId)
  );

  const services: (PriceFormService & {
    sellable: boolean;
    reason: string | null;
    version: number | null;
    temporary: boolean;
    testModeOnly: boolean;
  })[] = gameServices.map((o) => {
    const checkout = getCheckoutConfig(o.gameSlug, o.serviceSlug);
    const eligibility = getOrderEligibility(o.gameSlug, o.serviceSlug);
    const price = active.get(`${o.gameSlug}:${o.serviceSlug}`) ?? null;
    const dec = (n: number | null | undefined) => (n == null || !price ? "" : toDecimalString(n, price.currency));
    const adj = (m: Record<string, { type: string; amount?: number; bps?: number }>) =>
      Object.fromEntries(Object.entries(m).map(([k, v]) => [k, { type: v.type, value: v.type === "fixed" ? dec(v.amount ?? 0) : String((v.bps ?? 0) / 100) }]));
    return {
      gameSlug: o.gameSlug,
      serviceSlug: o.serviceSlug,
      title: o.title ?? o.serviceSlug,
      rankTiers:
        o.rankSystemId && o.fields.some((f) => f.key === "targetRank") ? (getRankSystem(o.rankSystemId)?.tiers ?? []).map((t) => ({ id: t.id, name: t.name })) : null,
      numberFields: [
        ...o.fields.filter((f) => f.type === "number").map((f) => ({ key: f.key, label: f.label })),
        // Champion Mastery: price per level gained (lib/pricing/units.ts).
        ...(o.fields.some((f) => f.key === "currentLevel") && o.fields.some((f) => f.key === "targetLevel")
          ? [{ key: "range:currentLevel:targetLevel", label: "Levels gained" }]
          : []),
      ],
      // Optional unit price per current-rank tier or per starting level.
      unitSteps: Object.fromEntries(
        [...o.fields.filter((f) => f.type === "number").map((f) => f.key), "range:currentLevel:targetLevel"].flatMap((key) => {
          const ids = unitStepKeys(
            key,
            o.fields,
            (id) => (getRankSystem(id)?.tiers ?? []).map((t) => t.id),
            (id, tierId) => (getRankSystem(id)?.tiers.find((t) => t.id === tierId)?.divisions ?? []).map((d) => d.id),
          );
          if (!ids) return [];
          // "diamond" -> "Diamond (all divisions)", "diamond:iv" -> "Diamond IV" (overrides the tier price).
          const tiers = new Map(
            o.fields.flatMap((f) =>
              f.type === "rank-picker"
                ? (getRankSystem(f.rankSystemId)?.tiers ?? []).flatMap((t) => [
                    [t.id, t.divisions?.length ? `${t.name} (all divisions)` : t.name] as const,
                    ...(t.divisions ?? []).map((d) => [`${t.id}:${d.id}`, `${t.name} ${d.label}`] as const),
                  ])
                : []
            )
          );
          return [[key, ids.map((id) => ({ id, name: tiers.get(id) ?? `Level ${id} -> ${Number(id) + 1}` }))]];
        })
      ),
      options: (checkout?.options ?? []).filter((x) => x.enabled).map((x) => ({ id: x.id, label: x.label })),
      modes: (checkout?.modes ?? []).filter((m) => m.enabled).map((m) => ({ id: m.id, label: m.label })),
      active: price
        ? {
            currency: price.currency,
            pricingModel: price.pricingModel,
            baseAmount: dec(price.baseAmount),
            unitFieldKey: price.unitFieldKey,
            unitAmount: price.unitAmount != null ? dec(price.unitAmount) : null,
            stepAmounts: Object.fromEntries(Object.entries(price.stepAmounts ?? {}).map(([k, v]) => [k, dec(v)])),
            optionPricing: adj(price.optionPricing as never),
            modePricing: adj(price.modePricing as never),
          }
        : null,
      sellable: eligibility.ok && price !== null,
      reason: !eligibility.ok
        ? "Catalog: not orderable (publication flags, or compliance review pending while Stripe is not in test mode)"
        : price
          ? null
          : "No active price",
      version: price?.version ?? null,
      temporary: price !== null && temporaryIds.has(price.id),
      testModeOnly: eligibility.ok && eligibility.complianceWaivedForTestMode,
    };
  });

  return (
    <div className="max-w-5xl">
      <p className="text-sm text-zinc-400">
        A service is purchasable only when the catalog enables live ordering <em>and</em> it has an active price. Saving creates a new price version; existing
        orders keep the price they were created with.
      </p>
      <section className="mt-4 rounded-xl border border-white/10 bg-white/3 p-4">
        <h2 className="text-lg font-semibold">Commission</h2>
        <p className="mb-3 text-sm text-zinc-400">
          In force: {policy ? `${policy.platformFeeBps / 100}% platform / ${policy.boosterShareBps / 100}% booster` : "none (payments disabled)"}. History:{" "}
          {history.map((h) => `${h.platformFeeBps / 100}% from ${h.effectiveFrom.toISOString().slice(0, 10)}`).join(", ")}.
        </p>
        <CommissionForm currentPlatformBps={policy?.platformFeeBps ?? null} />
      </section>
      {services.map((s) => (
        <section key={`${s.gameSlug}:${s.serviceSlug}`} className="mt-6 rounded-xl border border-white/10 bg-white/3 p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">
              {s.gameSlug} · {s.title}
            </h2>
            <div className="flex flex-wrap gap-2">
              {s.temporary ? <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs text-amber-200">Temporary price: replace before launch</span> : null}
              {s.testModeOnly ? <span className="rounded bg-sky-500/20 px-2 py-0.5 text-xs text-sky-200">Compliance pending: Stripe test mode only</span> : null}
              <span className={`rounded px-2 py-0.5 text-xs ${s.sellable ? "bg-emerald-500/20 text-emerald-200" : "bg-white/10 text-zinc-300"}`}>
                {s.sellable ? `Purchasable (price v${s.version})` : `Not purchasable: ${s.reason}`}
              </span>
            </div>
          </div>
          <ServicePriceForm service={s} />
        </section>
      ))}
    </div>
  );
}
