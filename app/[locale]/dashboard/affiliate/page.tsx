import { Link } from "@/i18n/navigation";
import { affiliateActivity, affiliateBalances, affiliateCommissions, affiliateRules, requireAffiliate } from "@/lib/affiliates/dashboard";
import { getPayoutMethodStatus } from "@/lib/finance/payout-methods";
import { siteUrl } from "@/lib/site/url";
import { BalanceTiles, card, CommissionTable, PageTitle, Tile } from "@/components/affiliates/AffiliateUi";
import { ClicksChart } from "@/components/affiliates/ClicksChart";
import { CopyField } from "@/components/affiliates/CopyField";

export const dynamic = "force-dynamic";

export default async function AffiliateOverviewPage() {
  const { user, affiliate } = await requireAffiliate();
  const [balances, activity, latest, rules, method] = await Promise.all([
    affiliateBalances(affiliate.id),
    affiliateActivity(affiliate.id),
    affiliateCommissions(affiliate.id, { take: 5 }),
    affiliateRules(),
    getPayoutMethodStatus(user.id),
  ]);
  const live = rules.enabled && affiliate.status === "ACTIVE";
  const first = affiliate.firstRateBps / 100;
  const later = affiliate.repeatRateBps / 100;
  return (
    <div className="space-y-6">
      <PageTitle title={`Hi ${affiliate.name}`}>Share your link or code. You earn when the customers you bring complete an order.</PageTitle>

      {!live ? (
        <p role="status" className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
          Your link and code are paused, so new customers do not count right now. Commission you already earned stays yours. Contact support if you have a question.
        </p>
      ) : null}
      {!method ? (
        <p className="rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
          We do not know where to pay you yet.{" "}
          <Link href="/dashboard/affiliate/payouts" className="font-semibold underline">
            Add your payment details
          </Link>
        </p>
      ) : null}

      <section className={`${card} grid gap-5 lg:grid-cols-2`}>
        <CopyField label="Your link" value={`${siteUrl().origin}/?ref=${affiliate.slug}`} note="You can add ?ref= and your name to any page of the site." />
        {affiliate.coupon ? (
          <CopyField label="Your code" value={affiliate.coupon.code} note={`Gives customers ${(affiliate.coupon.percentBps ?? 0) / 100}% off. If they qualify for a bigger discount, the order still counts for you.`} />
        ) : (
          <div>
            <p className="text-sm text-zinc-400">Your code</p>
            <p className="mt-1 text-sm text-zinc-300">You do not have a discount code. Ask us if you would like one.</p>
          </div>
        )}
      </section>

      <BalanceTiles balances={balances} holdDays={rules.holdDays} />

      <section className="grid gap-3 lg:grid-cols-3">
        <div className={`${card} lg:col-span-2`}>
          <h2 className="font-semibold text-white">Clicks on your link, last 30 days</h2>
          <ClicksChart days={activity.days} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
          <Tile label="Clicks, last 30 days" value={activity.clicks.toLocaleString("en-US")} />
          <Tile label="Paid orders, last 30 days" value={activity.paidOrders.toLocaleString("en-US")} note="Through your link or code" />
          <Tile label="Orders in progress" value={activity.inProgress.toLocaleString("en-US")} note="Commission comes when they are completed" />
        </div>
      </section>

      <section className={card}>
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="font-semibold text-white">Latest commission</h2>
          <Link href="/dashboard/affiliate/commissions" className="text-sm text-violet-300 hover:underline">
            See all
          </Link>
        </div>
        <CommissionTable rows={latest.rows} />
      </section>

      <section className={`${card} text-sm text-zinc-300`}>
        <h2 className="mb-2 font-semibold text-white">How you earn</h2>
        <ul className="list-disc space-y-1 ps-5">
          <li>
            {first}% of what a new customer pays on their first order{later > 0 && rules.repeatDays > 0 ? `, then ${later}% of their other orders for ${rules.repeatDays} days` : ""}.
          </li>
          <li>Commission can be lower on heavily discounted orders.</li>
          <li>Customers who had already bought before, and your own orders, do not count.</li>
          <li>
            The <Link href="/dashboard/affiliate/rules" className="underline">affiliate rules</Link> apply.
          </li>
          <li>Commission is locked for {rules.holdDays} days after the order is completed. If the customer is refunded, it is taken back in the same proportion.</li>
        </ul>
      </section>
    </div>
  );
}
