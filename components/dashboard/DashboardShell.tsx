"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Menu, X, LogOut, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { iconMap, getNavigation } from "@/lib/dashboard/navigation";
import type { UserRole } from "@/lib/dashboard/navigation";
import { ToastProvider } from "@/components/ui/toast";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { useTranslations } from "next-intl";

export interface DashboardUser {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  role: UserRole;
}

/** Admin detail pages belong to a tab of /dashboard/admin (for the highlighted sidebar item). */
const ADMIN_DETAIL_TAB: [string, string][] = [
  ["/dashboard/admin/orders", "orders"],
  ["/dashboard/admin/boosters", "boosters"],
  ["/dashboard/admin/support", "support"],
  ["/dashboard/admin/blog", "more"],
];

function isActive(pathname: string, href: string, tab: string | null) {
  const [path, query] = href.split("?");
  if (path === "/dashboard/admin") {
    // The admin page is one route with tabs: compare the tab.
    const current = pathname === path ? (tab ?? "todo") : (ADMIN_DETAIL_TAB.find(([p]) => pathname.startsWith(p + "/"))?.[1] ?? null);
    return current === (new URLSearchParams(query ?? "").get("tab") ?? "todo");
  }
  if (path === "/dashboard/customer" || path === "/dashboard/booster" || path === "/dashboard/affiliate") {
    return pathname === path;
  }
  return pathname === path || pathname.startsWith(path + "/");
}

export function DashboardSidebar({
  role,
  user,
  onNavigate,
  badges,
}: {
  role: UserRole;
  user: DashboardUser;
  onNavigate?: () => void;
  /** Admins: items waiting per navigation item id. */
  badges?: Record<string, number> | null;
}) {
  const t = useTranslations("Customer");
  const pathname = usePathname();
  const tab = useSearchParams().get("tab");
  const nav = getNavigation(role);
  const initials = (user.name || user.email || "?").slice(0, 2).toUpperCase();
  return (
    <aside className="flex h-full flex-col border-e border-white/10 bg-[#111319] text-white">
      <div className="flex h-16 items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="LegendsBoost home">
          <span className="grid size-9 place-items-center rounded-lg bg-violet-500 text-lg font-black text-white">L</span>
          <span className="font-bold tracking-tight text-white">Legends<span className="text-violet-400">Boost</span></span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-4" aria-label="Main navigation">
        {nav.map((item) => {
          const Icon = iconMap[item.icon];
          const active = isActive(pathname, item.href, tab);
          const badge = badges?.[item.id] ?? 0;
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition-colors",
                active
                  ? "border-violet-500/30 bg-violet-500/20 text-violet-300"
                  : "border-transparent bg-transparent text-zinc-400 hover:bg-white/5 hover:text-zinc-200",
              )}
            >
              {Icon && <Icon className="size-5" />}
              {/* Customer screens are translated (2026-12-02); booster and admin stay in English. */}
              {role === "CUSTOMER" ? t(`nav.${item.id}` as Parameters<typeof t>[0]) : item.label}
              {badge > 0 ? (
                <span className="ms-auto rounded-full bg-amber-400/90 px-2 py-0.5 text-[11px] font-bold tabular-nums text-black">{badge}</span>
              ) : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2">
          {user.image ? (
            <img src={user.image} alt="" className="size-9 rounded-full object-cover" />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-300">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-white">{user.name || user.email}</div>
            <div className="truncate text-xs text-zinc-400">{user.email}</div>
          </div>
        </div>
        <form action="/api/auth/signout" method="POST" className="mt-3 w-full">
          <button className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-transparent px-4 py-2.5 text-sm font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-200">
            <LogOut className="size-4" />
            {t("signOut")}
          </button>
        </form>
      </div>
    </aside>
  );
}

interface DashboardShellProps {
  role: UserRole;
  user: DashboardUser;
  children: React.ReactNode;
  initialUnreadCount?: number;
  /** Customers only: cashback balance per currency (minor units). */
  cashback?: { amount: number; currency: string }[] | null;
  /** Admins only: sidebar badges (items waiting per navigation item). */
  navBadges?: Record<string, number> | null;
}

function formatMinor(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount / 100);
  } catch {
    return `${(amount / 100).toFixed(2)} ${currency}`;
  }
}

/** Small header card: the customer's cashback balance, links to the cashback page. */
function CashbackBadge({ balances }: { balances: { amount: number; currency: string }[] }) {
  const t = useTranslations("Customer");
  const text = balances.map((b) => formatMinor(b.amount, b.currency)).join(" · ");
  return (
    <Link
      href="/dashboard/customer/cashback"
      title={t("cashbackBadgeTitle")}
      className="flex items-center gap-2 rounded-lg border border-emerald-400/25 bg-emerald-500/10 px-2.5 py-1.5 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/15"
    >
      <Wallet className="size-4 shrink-0 text-emerald-300" />
      <span className="flex flex-col leading-tight">
        <span className="hidden text-[10px] uppercase tracking-[0.12em] text-emerald-300/80 sm:block">{t("cashbackTitle")}</span>
        <span className="text-sm font-semibold tabular-nums text-emerald-100">{text}</span>
      </span>
    </Link>
  );
}

export function DashboardShell({ role, user, children, initialUnreadCount = 0, cashback = null, navBadges = null }: DashboardShellProps) {
  const t = useTranslations("Customer");
  const [open, setOpen] = useState(false);
  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#0b0c10] text-white">
        <div className="flex">
          <div className="hidden md:block md:w-64 md:shrink-0">
            <div className="fixed inset-y-0 start-0 w-64">
              <DashboardSidebar role={role} user={user} badges={navBadges} />
            </div>
          </div>
          {open && (
            <div className="fixed inset-0 z-50 md:hidden">
              <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
              <div className="relative h-full w-64">
                <DashboardSidebar role={role} user={user} badges={navBadges} onNavigate={() => setOpen(false)} />
              </div>
            </div>
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0b0c10]/80 backdrop-blur-md">
              <div className="flex h-16 items-center justify-between px-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <button className="md:hidden p-2 text-zinc-200" onClick={() => setOpen(true)} aria-label="Open navigation">
                    <Menu className="size-5" />
                  </button>
                  <span className="text-sm font-medium text-zinc-300">{role === "CUSTOMER" ? t("dashboard") : "Dashboard"}</span>
                </div>
                <div className="flex items-center gap-3">
                  {role === "CUSTOMER" && cashback && cashback.length > 0 ? <CashbackBadge balances={cashback} /> : null}
                  <NotificationBell initialUnreadCount={initialUnreadCount} isAdmin={role === "ADMIN"} />
                  {user.image ? (
                    <img src={user.image} alt="" className="size-8 rounded-full object-cover" />
                  ) : (
                    <div className="grid size-8 place-items-center rounded-full bg-violet-500/20 text-xs font-semibold text-violet-300">
                      {(user.name || user.email || "?").slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
              </div>
            </header>
            <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
              <div className="mx-auto w-full max-w-7xl">{children}</div>
            </main>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}
