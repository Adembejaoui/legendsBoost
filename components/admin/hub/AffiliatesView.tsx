import { Link } from "@/i18n/navigation";
import { adminHref } from "@/lib/admin/hub";
import { affiliateOverview } from "@/lib/affiliates/service";
import { getConfig } from "@/lib/config";
import { formatMoney } from "@/lib/money";
import { siteUrl } from "@/lib/site/url";
import { AffiliateApplicationsSection, AffiliateWarningsSection } from "./AffiliateQueues";
import { RevealPayoutMethod } from "@/components/finance/PayoutMethodCard";
import { AffiliateCodeForm, AffiliateCreateForm, AffiliateInvite, AffiliatePayoutForm, AffiliatePayoutVoid, AffiliateRatesForm, AffiliateToggle } from "@/components/finance/AffiliatesAdmin";

const card = "rounded-lg border border-white/10 bg-white/5 p-4";
const th = "px-3 py-2 text-start text-xs font-medium uppercase tracking-wide text-zinc-400";
const td = "px-3 py-2 align-top";
const day = (d: Date) => d.toISOString().slice(0, 10);

/** Affiliates: add, see results, pause, and record payouts sent by hand. */
export async function AffiliatesView() {
  const [{ affiliates, commissions, payouts }, enabled, first, repeat, repeatDays, holdDays] = await Promise.all([
    affiliateOverview(),
    getConfig("affiliate_enabled"),
    getConfig("affiliate_first_rate_bps"),
    getConfig("affiliate_repeat_rate_bps"),
    getConfig("affiliate_repeat_days"),
    getConfig("affiliate_hold_days"),
  ]);
  const base = siteUrl().origin;
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-400">
        {enabled ? "On" : "Off"} · commission on what new customers pay, once the order is completed · later orders count for {repeatDays} days · locked for{" "}
        {holdDays} days · refunds take it back. Paid from the platform fee, never from the booster. Change these in{" "}
        <Link href={adminHref("more", { view: "settings" })} className="underline">
          Settings
        </Link>
        .
      </p>
      <AffiliateWarningsSection hideEmpty />
      <AffiliateApplicationsSection hideEmpty />
      <section className={card}>
        <h2 className="font-semibold">New affiliate</h2>
        <p className="mb-3 mt-1 text-sm text-zinc-400">Creates their affiliate account and emails them how to sign in. Only admins can do this.</p>
        <AffiliateCreateForm firstPercent={first / 100} repeatPercent={repeat / 100} />
      </section>

      <section className={card}>
        <h2 className="mb-3 font-semibold">Affiliates</h2>
        {affiliates.length === 0 ? (
          <p className="text-sm text-zinc-400">No affiliates yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className={th}>Affiliate</th>
                  <th className={th}>Link and code</th>
                  <th className={th}>Results</th>
                  <th className={th}>Commission</th>
                  <th className={th}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {affiliates.map((a) => (
                  <tr key={a.id}>
                    <td className={td}>
                      {a.name}
                      <span className="block text-xs text-zinc-400">{a.email}</span>
                      <span className="block text-xs text-zinc-400">
                        {a.firstRateBps / 100}% first order, {a.repeatRateBps / 100}% later
                      </span>
                      {a.note ? <span className="block break-all text-xs text-zinc-500">{a.note}</span> : null}
                      <div className="mt-1">
                        <AffiliateRatesForm id={a.id} firstPercent={a.firstRateBps / 100} repeatPercent={a.repeatRateBps / 100} />
                      </div>
                    </td>
                    <td className={`${td} text-xs`}>
                      <span className="font-mono">{`${base}/?ref=${a.slug}`}</span>
                      {a.coupon ? (
                        <span className="mt-1 block">
                          <span className="font-mono">{a.coupon.code}</span> (−{(a.coupon.percentBps ?? 0) / 100}%)
                        </span>
                      ) : null}
                      <div className="mt-1">
                        <AffiliateCodeForm id={a.id} current={a.coupon?.code ?? null} />
                      </div>
                    </td>
                    <td className={`${td} text-xs tabular-nums`}>
                      <span className="block">Clicks (30 days): {a.clicks30d}</span>
                      <span className="block">Paid orders sent: {a.newCustomerOrders}</span>
                    </td>
                    <td className={td}>
                      {a.balances.length === 0 ? <span className="text-zinc-500">—</span> : null}
                      {a.balances.map((b) => (
                        <div key={b.currency} className="mb-2 space-y-1">
                          <p>
                            <span className="font-semibold">{formatMoney(b.available, b.currency)}</span> to pay
                            {b.pending > 0 ? ` · ${formatMoney(b.pending, b.currency)} locked` : ""}
                          </p>
                          <p className="text-xs text-zinc-400">
                            Paid out {formatMoney(b.paid, b.currency)} · sales {formatMoney(b.sales, b.currency)}
                            {b.debt > 0 ? ` · owes ${formatMoney(b.debt, b.currency)} after refunds` : ""}
                          </p>
                          {a.openWarnings > 0 && b.available > 0 ? <p className="text-xs text-amber-200">Check the suspicious orders above before you pay.</p> : null}
                          {b.available > 0 && b.available >= b.minPayout && a.acceptedRules ? (
                            a.payoutMethod?.lockedUntil ? (
                              <p className="text-xs text-amber-200">They changed their payment details. Pay after {day(new Date(a.payoutMethod.lockedUntil))}.</p>
                            ) : (
                              <AffiliatePayoutForm id={a.id} name={a.name} amount={b.available} currency={b.currency} savedType={a.payoutMethod?.type ?? null} />
                            )
                          ) : b.available > 0 && !a.acceptedRules ? (
                            <p className="text-xs text-amber-200">Cannot be paid yet: they have not accepted the rules.</p>
                          ) : b.available > 0 ? (
                            <p className="text-xs text-zinc-500">Payout from {formatMoney(b.minPayout, b.currency)}</p>
                          ) : null}
                        </div>
                      ))}
                      <div className="mt-1 text-xs text-zinc-400">
                        {a.payoutMethod ? <RevealPayoutMethod url={`/api/admin/finance/affiliates/${a.id}/method`} hint={a.payoutMethod.hint} /> : "No payment details yet"}
                      </div>
                    </td>
                    <td className={`${td} space-y-1`}>
                      <span className={`block ${a.status === "ACTIVE" ? "text-emerald-400" : "text-zinc-500"}`}>{a.status === "ACTIVE" ? "Active" : "Paused"}</span>
                      <AffiliateToggle id={a.id} active={a.status === "ACTIVE"} />
                      {a.joined && !a.acceptedRules ? <span className="block pt-1 text-xs text-amber-200">Has not accepted the rules</span> : null}
                      {a.joined ? null : (
                        <>
                          <span className="block pt-1 text-xs text-amber-200">Has not signed in yet</span>
                          <AffiliateInvite id={a.id} />
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {commissions.length > 0 ? (
        <section className={card}>
          <h2 className="mb-3 font-semibold">Latest commissions</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className={th}>Date</th>
                  <th className={th}>Affiliate</th>
                  <th className={th}>Order</th>
                  <th className={th}>Detail</th>
                  <th className={`${th} text-end`}>Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {commissions.map((e) => (
                  <tr key={e.id}>
                    <td className={`${td} whitespace-nowrap text-zinc-400`}>{day(e.createdAt)}</td>
                    <td className={td}>{e.affiliate.name}</td>
                    <td className={`${td} font-mono text-xs`}>
                      {e.orderId ? (
                        <Link href={`/dashboard/${e.orderId}`} className="hover:underline">
                          #{e.orderId.slice(-8).toUpperCase()}
                        </Link>
                      ) : null}
                    </td>
                    <td className={`${td} text-xs text-zinc-400`}>
                      {e.kind === "EARN"
                        ? `${(e.rateBps ?? 0) / 100}% of ${formatMoney(e.baseAmount ?? 0, e.currency)} · can be paid from ${e.availableAt ? day(e.availableAt) : ""}`
                        : e.idempotencyKey.startsWith("affiliate:refused:") ? "Cancelled: suspicious order" : "Taken back after a refund or dispute"}
                    </td>
                    <td className={`${td} text-end tabular-nums ${e.amount > 0 ? "text-emerald-300" : "text-rose-300"}`}>{formatMoney(e.amount, e.currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {payouts.length > 0 ? (
        <section className={card}>
          <h2 className="mb-3 font-semibold">Payouts</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className={th}>Date</th>
                  <th className={th}>Affiliate</th>
                  <th className={th}>Amount</th>
                  <th className={th}>Reference</th>
                  <th className={th} />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payouts.map((p) => (
                  <tr key={p.id}>
                    <td className={`${td} whitespace-nowrap text-zinc-400`}>{day(p.paidAt)}</td>
                    <td className={td}>{p.affiliate.name}</td>
                    <td className={`${td} tabular-nums ${p.voidedAt ? "text-zinc-500 line-through" : ""}`}>{formatMoney(p.amount, p.currency)}</td>
                    <td className={`${td} text-xs text-zinc-400`}>
                      {p.method} · {p.externalReference}
                    </td>
                    <td className={td}>{p.voidedAt ? <span className="text-xs text-zinc-400">Cancelled: {p.voidReason}</span> : <AffiliatePayoutVoid id={p.id} />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
