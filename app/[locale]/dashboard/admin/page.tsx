import { Link } from "@/i18n/navigation";
import { redirect } from "next/navigation";
import { adminAnalytics, type AnalyticsRange } from "@/lib/admin/analytics";
import { formatMoney } from "@/lib/money";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { devLogRedirect, getRoleHomePath } from "@/lib/dashboard/role-routing";
import { jobProblems } from "@/lib/automation/admin-alerts";
import { ADMIN_TABS, adminHref, adminQueueCounts, parseAdminTab, tabCounts, type AdminQueueCounts, type AdminTab } from "@/lib/admin/hub";
import { SubNav, TabNav, type NavItem } from "@/components/admin/hub/TabNav";
import { BoosterChangesSection, CancellationsSection, CompletionsSection, DraftOrdersSection } from "@/components/admin/hub/OrderQueues";
import { LiveBoard, OrderSearch } from "@/components/admin/hub/OrdersViews";
import {
  ApplicationsQueue, BoosterDirectoryView, DeletionRequestsSection, FineAppealsSection, RecentFinesSection, UsersView,
} from "@/components/admin/hub/BoosterViews";
import {
  DisputesSection, EarningsToReleaseSection, EarningsToSplitSection, FinanceTiles, PaymentsToReviewSection, PayoutRequestsSection,
  ProcessingProblemsSection, RecentPaymentsSection,
} from "@/components/admin/hub/FinanceQueues";
import { AffiliateApplicationsSection, AffiliateWarningsSection } from "@/components/admin/hub/AffiliateQueues";
import { AffiliatesView } from "@/components/admin/hub/AffiliatesView";
import { CashbackView, CouponsView, LedgerView, PricingView } from "@/components/admin/hub/FinanceViews";
import { ChatFlagsSection, TicketsWaitingSection } from "@/components/admin/hub/SupportViews";
import { BlogListView, SettingsView } from "@/components/admin/hub/ContentViews";
import { MarketingView } from "@/components/admin/hub/MarketingViews";
import { SupportTicketList } from "@/components/support/SupportTicketList";

export const dynamic = "force-dynamic";

type SP = {
  tab?: string;
  view?: string;
  days?: string;
  q?: string;
  role?: string;
  status?: string;
  orderId?: string;
  boosterId?: string;
  cursor?: string;
};

function moneyLine(m: Record<string, number>) {
  const entries = Object.entries(m).filter(([, v]) => v !== 0);
  return entries.length ? entries.map(([c, v]) => formatMoney(v, c)).join(" · ") : formatMoney(0, "EUR");
}

/** Sub-views of each tab: id, label, waiting count. The first is the default. */
function views(tab: AdminTab, c: AdminQueueCounts): [string, string, number?][] {
  switch (tab) {
    case "orders":
      return [
        ["live", "Live board"],
        ["requests", "Requests", c.completions + c.cancellations + c.boosterChanges + c.drafts],
        ["all", "All orders"],
      ];
    case "boosters":
      return [
        ["directory", "Boosters"],
        ["applications", "Applications", c.applications],
        ["fines", "Fines", c.fineAppeals],
        ["users", "All users", c.deletions],
      ];
    case "finance":
      return [
        ["overview", "Overview & payouts", c.payouts + c.earningsToSplit + c.earningsToRelease + c.paymentsToReview],
        ["payments", "Payments & refunds"],
        ["ledger", "Ledger"],
        ["coupons", "Discount codes"],
        ["cashback", "Cashback"],
        ["affiliates", "Affiliates"],
        ["pricing", "Pricing & commission"],
      ];
    case "support":
      return [
        ["tickets", "Tickets", c.tickets],
        ["flags", "Chat flags", c.chatFlags],
      ];
    case "more":
      return [
        ["blog", "Blog"],
        ["marketing", "Marketing emails"],
        ["settings", "Settings"],
      ];
    default:
      return [];
  }
}

function Group({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null;
  return (
    <div className="space-y-5 rounded-xl border border-white/10 bg-white/[0.02] p-4">
      <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">
        {title} <span className="text-amber-300">{count}</span>
      </h2>
      {children}
    </div>
  );
}

/** To do: everything waiting for an admin, with the same decision buttons as before. */
function TodoTab({ c }: { c: AdminQueueCounts }) {
  const t = tabCounts(c);
  if (t.todo === 0) {
    return <p className="rounded-xl border border-dashed border-white/15 p-10 text-center text-sm text-zinc-400">Nothing is waiting for you.</p>;
  }
  return (
    <div className="space-y-5">
      <Group title="Orders" count={t.orders}>
        <CompletionsSection hideEmpty />
        <CancellationsSection hideEmpty />
        <BoosterChangesSection hideEmpty />
        <DraftOrdersSection hideEmpty />
      </Group>
      <Group title="Boosters & accounts" count={t.boosters}>
        <ApplicationsQueue hideEmpty />
        <FineAppealsSection hideEmpty />
        <DeletionRequestsSection hideEmpty />
      </Group>
      <Group title="Money" count={t.finance}>
        <PayoutRequestsSection hideEmpty />
        <EarningsToSplitSection hideEmpty />
        <EarningsToReleaseSection hideEmpty readyOnly />
        <PaymentsToReviewSection hideEmpty />
        <AffiliateWarningsSection hideEmpty />
        <AffiliateApplicationsSection hideEmpty />
      </Group>
      <Group title="Support" count={t.support}>
        <TicketsWaitingSection hideEmpty />
        <ChatFlagsSection hideEmpty />
      </Group>
    </div>
  );
}

async function TabContent({ tab, view, sp, c, topBoosters }: { tab: AdminTab; view: string; sp: SP; c: AdminQueueCounts; topBoosters: React.ReactNode }) {
  switch (`${tab}:${view}`) {
    case "orders:live":
      return <LiveBoard />;
    case "orders:requests":
      return (
        <div className="space-y-8">
          <CompletionsSection />
          <CancellationsSection />
          <BoosterChangesSection />
          <DraftOrdersSection />
        </div>
      );
    case "orders:all":
      return <OrderSearch q={sp.q} status={sp.status} />;
    case "boosters:directory":
      return (
        <div className="space-y-6">
          {topBoosters}
          <BoosterDirectoryView status={sp.status} />
        </div>
      );
    case "boosters:applications":
      return <ApplicationsQueue />;
    case "boosters:fines":
      return (
        <div className="space-y-8">
          <FineAppealsSection />
          <RecentFinesSection />
        </div>
      );
    case "boosters:users":
      return (
        <div className="space-y-8">
          <DeletionRequestsSection />
          <UsersView q={sp.q} role={sp.role} />
        </div>
      );
    case "finance:overview":
      return (
        <div className="space-y-8">
          <FinanceTiles />
          <PayoutRequestsSection />
          <EarningsToSplitSection />
          <EarningsToReleaseSection />
          <PaymentsToReviewSection />
          <DisputesSection />
          <ProcessingProblemsSection />
        </div>
      );
    case "finance:payments":
      return <RecentPaymentsSection />;
    case "finance:ledger":
      return <LedgerView orderId={sp.orderId} boosterId={sp.boosterId} cursor={sp.cursor} />;
    case "finance:coupons":
      return <CouponsView />;
    case "finance:cashback":
      return <CashbackView />;
    case "finance:affiliates":
      return <AffiliatesView />;
    case "finance:pricing":
      return <PricingView />;
    case "support:tickets":
      return (
        <div className="space-y-8">
          <TicketsWaitingSection />
          <SupportTicketList isAdmin={true} />
        </div>
      );
    case "support:flags":
      return <ChatFlagsSection />;
    case "more:blog":
      return <BlogListView />;
    case "more:marketing":
      return <MarketingView />;
    case "more:settings":
      return <SettingsView />;
    default:
      return <TodoTab c={c} />;
  }
}

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<SP> }) {
  const ctx = await getDashboardContext();
  if (!ctx) {
    devLogRedirect({ from: "/dashboard/admin", to: "/login", databaseRole: null, boosterStatus: null, reason: "Unauthenticated: no session" });
    redirect("/login");
  }
  if (ctx.user.role !== "ADMIN") {
    const to = getRoleHomePath(ctx.user.role);
    devLogRedirect({
      from: "/dashboard/admin",
      to,
      databaseRole: ctx.user.role,
      boosterStatus: ctx.boosterProfile?.verificationStatus ?? null,
      reason: "Only admins use the admin dashboard",
    });
    redirect(to);
  }

  const sp = await searchParams;
  const tab = parseAdminTab(sp.tab);
  const days: AnalyticsRange = sp.days === "30" ? 30 : 7;
  const [a, jobs, counts] = await Promise.all([adminAnalytics(days), jobProblems().catch(() => []), adminQueueCounts()]);
  const perTab = tabCounts(counts);
  const tabViews = views(tab, counts);
  const view = tabViews.some(([id]) => id === sp.view) ? (sp.view as string) : (tabViews[0]?.[0] ?? "");
  const daysHref = (d: number) => adminHref(tab, { view: sp.view, days: d === 7 ? undefined : String(d) });

  const tiles: [string, string, string?][] = [
    ["Paid orders", String(a.paidOrders)],
    ["Revenue", moneyLine(a.revenue), "what customers paid"],
    ["Platform margin", moneyLine(a.platformMargin), "commission, bid margins, fines, tip commission"],
    ["Owed to boosters", moneyLine(a.owedToBoosters), "earned, not paid out (all time)"],
    ["Avg. time until taken", a.avgMinutesToClaim === null ? "—" : `${a.avgMinutesToClaim} min`, "payment to a booster taking it"],
    ["Completed / cancelled", `${a.completedOrders} / ${a.cancelledOrders}`],
    ["Start warnings", String(a.startWarnings), "not started within the limit"],
    ["Inactivity warnings", String(a.inactivityWarnings)],
  ];

  const tabItems: NavItem[] = ADMIN_TABS.map((t) => ({ id: t.id, label: t.label, href: adminHref(t.id), count: perTab[t.id] }));
  const subItems: NavItem[] = tabViews.map(([id, label, count]) => ({ id, label, href: adminHref(tab, { view: id }), count }));

  const topBoosters = (
    <section className="rounded-xl border border-white/10 bg-white/5 p-4">
      <h2 className="text-sm font-semibold">Top boosters ({days} days)</h2>
      {a.topBoosters.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-500">No completed orders in this period.</p>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
          {a.topBoosters.map((b) => (
            <li key={b.id} className="flex gap-2">
              <Link href={`/dashboard/admin/boosters/${b.id}`} className="text-violet-300 hover:underline">
                {b.name}
              </Link>
              <span className="text-zinc-400">{b.completed} completed</span>
              <span className="text-zinc-400">{b.rating !== null ? `★ ${b.rating.toFixed(1)}` : "no reviews"}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <div className="space-y-5 text-white">
      {/* Scheduled jobs late or failing (checked on every visit, so it shows even if the alert job stopped). */}
      {jobs.length > 0 ? (
        <div role="alert" className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">
          <p className="font-semibold">Scheduled jobs need attention</p>
          <ul className="mt-1 list-disc space-y-0.5 ps-5 text-amber-200/90">
            {jobs.map((j) => (
              <li key={j.job}>
                <span className="font-mono">{j.job}</span>:{" "}
                {j.problem === "late" ? `no run for ${j.minutes} minutes (check cron-job.org)` : `last run failed: ${j.error}`}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Admin</h1>
          <p className="mt-1 text-sm text-zinc-400">
            {perTab.todo > 0 ? `${perTab.todo} item${perTab.todo === 1 ? "" : "s"} waiting for you.` : "Nothing waiting."} Figures: last {days} days.
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          {[7, 30].map((d) => (
            <Link key={d} href={daysHref(d)} className={`rounded-full px-3 py-1 ${days === d ? "bg-white/15" : "bg-white/5 text-zinc-400"}`}>
              {d} days
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-8">
        {tiles.map(([label, value, hint]) => (
          <div key={label} title={hint} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
            <div className="truncate text-[11px] text-zinc-400">{label}</div>
            <div className="mt-0.5 truncate text-sm font-semibold">{value}</div>
          </div>
        ))}
      </div>

      <TabNav items={tabItems} active={tab} />
      {subItems.length > 0 ? <SubNav items={subItems} active={view} /> : null}

      <TabContent tab={tab} view={view} sp={sp} c={counts} topBoosters={topBoosters} />
    </div>
  );
}
