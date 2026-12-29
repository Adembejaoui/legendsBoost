import { affiliateBalances, affiliatePayouts, affiliateRules, requireAffiliate } from "@/lib/affiliates/dashboard";
import { getPayoutMethodStatus } from "@/lib/finance/payout-methods";
import { formatMoney } from "@/lib/money";
import { PayoutMethodCard } from "@/components/finance/PayoutMethodCard";
import { BalanceTiles, card, PageTitle, shortDay } from "@/components/affiliates/AffiliateUi";

export const dynamic = "force-dynamic";

const METHOD: Record<string, string> = { PAYPAL: "PayPal", BANK: "Bank transfer", CRYPTO: "Crypto", OTHER: "Other" };
const th = "px-3 py-2 text-start text-xs font-medium text-zinc-400";
const td = "px-3 py-2.5 align-top";

export default async function AffiliatePayoutsPage() {
  const { user, affiliate } = await requireAffiliate();
  const [balances, payouts, method, rules] = await Promise.all([affiliateBalances(affiliate.id), affiliatePayouts(affiliate.id), getPayoutMethodStatus(user.id), affiliateRules()]);
  return (
    <div className="space-y-6">
      <PageTitle title="Payouts">You do not need to ask: we send what is ready once it reaches the minimum, to the details you save here.</PageTitle>
      <BalanceTiles balances={balances} holdDays={rules.holdDays} />
      <PayoutMethodCard readiness={{ method }} />
      <section className={card}>
        <h2 className="mb-3 font-semibold text-white">Payout history</h2>
        {payouts.length === 0 ? (
          <p className="text-sm text-zinc-400">No payouts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm text-white">
              <thead>
                <tr>
                  <th className={th}>Date</th>
                  <th className={th}>Amount</th>
                  <th className={th}>Sent to</th>
                  <th className={th}>Reference</th>
                  <th className={th}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {payouts.map((p) => (
                  <tr key={p.id}>
                    <td className={`${td} whitespace-nowrap text-zinc-400`}>{shortDay(p.paidAt)}</td>
                    <td className={`${td} font-medium tabular-nums`}>{formatMoney(p.amount, p.currency)}</td>
                    <td className={td}>{p.methodHint ?? METHOD[p.method] ?? p.method}</td>
                    <td className={`${td} break-all text-zinc-300`}>{p.externalReference}</td>
                    <td className={td}>{p.voidedAt ? <span className="text-amber-200">Cancelled, back in your balance</span> : <span className="text-emerald-300">Paid</span>}</td>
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
