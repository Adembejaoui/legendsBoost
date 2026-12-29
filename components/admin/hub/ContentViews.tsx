import { Link } from "@/i18n/navigation";
import { listBlogPostsAdmin } from "@/lib/blog/service";
import { getGame } from "@/lib/catalog/games";
import { LOCALE_NAMES, routing } from "@/i18n/routing";
import { listConfig } from "@/lib/config";
import { ConfigRow } from "@/components/admin/Phase9Controls";

/** Every article with its language versions. */
export async function BlogListView() {
  const posts = await listBlogPostsAdmin();
  const groups = new Map<string, typeof posts>();
  for (const p of posts) groups.set(p.translationGroup, [...(groups.get(p.translationGroup) ?? []), p]);
  const now = new Date();
  const status = (p: (typeof posts)[number]) =>
    p.status !== "PUBLISHED"
      ? { label: "Draft", cls: "bg-white/10 text-zinc-300" }
      : p.publishedAt && p.publishedAt > now
        ? { label: "Scheduled", cls: "bg-amber-500/15 text-amber-300" }
        : { label: "Published", cls: "bg-emerald-500/15 text-emerald-300" };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Blog articles</h2>
          <p className="text-sm text-zinc-400">Articles in Markdown, one version per language. Published articles appear on /blog and in the sitemap.</p>
        </div>
        <Link href="/dashboard/admin/blog/new" className="rounded-md bg-violet-500 px-4 py-2 text-sm font-semibold hover:bg-violet-400">
          New article
        </Link>
      </div>
      {groups.size === 0 ? (
        <p className="rounded-lg border border-dashed border-white/10 p-10 text-center text-sm text-zinc-500">No articles yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-start text-xs uppercase tracking-wide text-zinc-400">
                <th className="px-3 py-2">Article</th>
                <th className="px-3 py-2">Game</th>
                {routing.locales.map((l) => (
                  <th key={l} className="px-3 py-2">{LOCALE_NAMES[l]}</th>
                ))}
                <th className="px-3 py-2">Last change</th>
              </tr>
            </thead>
            <tbody>
              {[...groups.values()].map((versions) => {
                const main = versions.find((v) => v.locale === routing.defaultLocale) ?? versions[0];
                return (
                  <tr key={main.translationGroup} className="border-b border-white/[0.06] align-top">
                    <td className="px-3 py-2">
                      <Link href={`/dashboard/admin/blog/${main.id}`} className="font-medium hover:underline">
                        {main.title}
                      </Link>
                    </td>
                    <td className="px-3 py-2 text-zinc-400">{main.gameSlug ? (getGame(main.gameSlug)?.shortName ?? main.gameSlug) : "General"}</td>
                    {routing.locales.map((l) => {
                      const v = versions.find((x) => x.locale === l);
                      if (!v)
                        return (
                          <td key={l} className="px-3 py-2">
                            <Link href={`/dashboard/admin/blog/new?translationOf=${main.id}&locale=${l}`} className="text-xs text-zinc-500 hover:text-white">
                              + Add
                            </Link>
                          </td>
                        );
                      const s = status(v);
                      return (
                        <td key={l} className="px-3 py-2">
                          <Link href={`/dashboard/admin/blog/${v.id}`} className={`rounded-full px-2 py-0.5 text-xs ${s.cls}`}>
                            {s.label}
                          </Link>
                        </td>
                      );
                    })}
                    <td className="px-3 py-2 text-zinc-400">{new Date(Math.max(...versions.map((v) => v.updatedAt.getTime()))).toISOString().slice(0, 10)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/** What each setting does (shown above the editor). */
const HELP: Record<string, string> = {
  bid_window_sec: "Length of a bidding window, started by the first bid (seconds).",
  min_bid_bps: "Lowest accepted bid, as a share of the payout (10000 = 100%; 7550 = payout minus 24.5%).",
  claim_now_discount_bps: "Claim now pays the payout minus this share (2500 = 25%).",
  preferred_booster_window_min: "Minutes a customer-chosen booster has the order alone.",
  max_concurrent_orders: "Active orders per booster (can be raised per booster).",
  booster_trial_orders: "Orders a new booster takes on trial.",
  release_grace_min: "Free release window after taking an order (minutes).",
  contact_sla_min: "Minutes to message the customer after taking an order (warning).",
  start_sla_min: "Minutes to start an order after taking it (warning and strike).",
  inactivity_warn_hours: "Hours without games or messages before an inactivity warning.",
  stall_contact_alert_min: "Minutes after taking an order with no message to the customer before the booster gets an alert with sound.",
  stall_email_hours: "Hours without booster activity before a warning email.",
  inactivity_release_hours: "Hours without booster activity before the order is taken back and the booster fined (final warning 1 hour earlier).",
  stall_fine_not_started_bps: "Fine for an order taken back before it was started, as a share of the booster payout (1000 = 10%).",
  stall_fine_in_progress_bps: "Fine for an order taken back while in progress, as a share of the booster payout (2000 = 20%). Doubled on the 2nd in 30 days; the 3rd also blocks new claims.",
  unclaimed_alert_min: "Minutes a paid order can wait without a booster before admins and eligible boosters are alerted.",
  completion_wait_alert_hours: "Hours a completion can wait for an admin decision before a reminder (then once a day).",
  ticket_reply_alert_hours: "Hours a support ticket can wait for an admin reply before a reminder.",
  cashback_enabled: "Customers earn and spend cashback (existing balances are kept when off).",
  cashback_rate_bps: "Cashback earned on the amount paid when an order is completed (500 = 5%).",
  volume_discount_tiers: "Automatic discount by order size: [{minAmount (USD cents), bps}]. Default 5% / 10% from $50 / 15% from $100. Never added to a coupon: the bigger one applies. [] = off.",
  cashback_max_order_bps: "The most of an order cashback can pay (5000 = 50%); also never more than the platform commission.",
  cashback_expiry_days: "Days before earned cashback expires.",
  affiliate_enabled: "Affiliate links and codes bring new commission (earned commission is kept when off).",
  affiliate_first_rate_bps: "Default commission on a new customer's first order, for affiliates you add from now on (1000 = 10%).",
  affiliate_repeat_rate_bps: "Default commission on that customer's later orders, for affiliates you add from now on (500 = 5%).",
  affiliate_repeat_days: "Days after the first order during which later orders still earn commission.",
  affiliate_hold_days: "Days commission stays locked after the order is completed.",
  affiliate_min_payout_minor: "Smallest affiliate payout, in euro cents (5000 = 50 EUR; converted for other currencies).",
  fine_schedule: "Fine rules shown to boosters, with suggested amounts in cents.",
  payout_method_cooldown_hours: "Payout pause after a booster changes their payout method.",
  match_retention_days: "Days match and rank history are kept after an order ends.",
  checkout_hold_ttl_min: "Minutes an unpaid checkout is held.",
  tracker_provider: "riot = Riot tracking on; manual / mock = off.",
  riot_full_refresh_min: "Minutes between full Riot profile refreshes.",
  lp_current_discount_bps: "Price discount by current LP bracket.",
  lp_gain_adjust_bps: "Price change by LP gain per win (low / normal / high).",
  eta_model: "Estimated completion time model.",
};

/** Every setting, validated and audited on save. */
export async function SettingsView() {
  const rows = await listConfig();
  return (
    <div className="max-w-4xl space-y-4">
      <p className="text-sm text-zinc-400">Values are checked before saving; every change is written to the audit log. Changes apply within 30 seconds.</p>
      {rows.map((r) => (
        <div key={r.key} className="space-y-1">
          {HELP[r.key] ? <p className="text-xs text-zinc-400">{HELP[r.key]}</p> : null}
          <ConfigRow configKey={r.key} value={r.value} defaultValue={r.default} overridden={r.overridden} />
        </div>
      ))}
    </div>
  );
}
