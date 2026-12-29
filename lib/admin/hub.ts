import { cache } from "react";
import { getLocale } from "next-intl/server";
import prisma from "@/lib/prisma";
import { redirect } from "@/i18n/navigation";

/**
 * The admin dashboard is one page with tabs (2026-12-04): /dashboard/admin?tab=…&view=….
 * The old admin list pages redirect to their tab; detail pages (an order, a
 * booster, a blog post, a ticket) stay separate pages.
 */
export const ADMIN_TABS = [
  { id: "todo", label: "To do" },
  { id: "orders", label: "Orders" },
  { id: "boosters", label: "Boosters & users" },
  { id: "finance", label: "Finance" },
  { id: "support", label: "Support" },
  { id: "more", label: "Blog, emails & settings" },
] as const;
export type AdminTab = (typeof ADMIN_TABS)[number]["id"];

export function parseAdminTab(tab: string | undefined): AdminTab {
  return ADMIN_TABS.some((t) => t.id === tab) ? (tab as AdminTab) : "todo";
}

/** Link to a tab: adminHref("finance", { view: "ledger", orderId }) → /dashboard/admin?tab=finance&view=ledger&orderId=… */
export function adminHref(tab: AdminTab, params: Record<string, string | undefined | null> = {}) {
  const qs = new URLSearchParams();
  if (tab !== "todo") qs.set("tab", tab);
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/dashboard/admin?${s}` : "/dashboard/admin";
}

/** Old admin list routes: send the admin to the tab that replaced the page, keeping the language. */
export async function redirectToAdminTab(tab: AdminTab, params: Record<string, string | undefined | null> = {}): Promise<never> {
  return redirect({ href: adminHref(tab, params), locale: await getLocale() });
}

export type AdminQueueCounts = {
  drafts: number;
  cancellations: number;
  boosterChanges: number;
  completions: number;
  applications: number;
  fineAppeals: number;
  deletions: number;
  payouts: number;
  earningsToSplit: number;
  earningsToRelease: number;
  paymentsToReview: number;
  tickets: number;
  chatFlags: number;
  affiliateWarnings: number;
  affiliateApplications: number;
};

/** Support tickets whose last message is not an admin reply (open or in progress). */
export async function ticketsWaitingForAdmin(take = 200) {
  const tickets = await prisma.supportTicket.findMany({
    where: { status: { in: ["OPEN", "IN_PROGRESS"] } },
    orderBy: { updatedAt: "asc" },
    take,
    select: {
      id: true,
      subject: true,
      priority: true,
      createdAt: true,
      customer: { select: { name: true, email: true } },
      messages: { orderBy: { createdAt: "desc" }, take: 1, select: { isAdminReply: true, createdAt: true } },
    },
  });
  return tickets
    .filter((t) => !t.messages[0]?.isAdminReply)
    .map((t) => ({ ...t, waitingSince: t.messages[0]?.createdAt ?? t.createdAt }));
}

/** Payments flagged for review that still hold money (received more than refunded). */
export async function paymentsNeedingReview() {
  const rows = await prisma.payment.findMany({ where: { reviewReason: { not: null } }, orderBy: { updatedAt: "desc" }, take: 50 });
  return rows.filter((p) => (p.amountReceived ?? 0) > p.amountRefunded);
}

/** Everything waiting for an admin decision, counted (sidebar badges, tab badges, To do). Once per request. */
export const adminQueueCounts = cache(async function adminQueueCounts(): Promise<AdminQueueCounts> {
  const [
    drafts, cancellations, boosterChanges, completions, applications, fineAppeals, deletions,
    payouts, earningsToSplit, earningsToRelease, payments, tickets, chatFlags, affiliateWarnings, affiliateApplications,
  ] = await Promise.all([
    prisma.order.count({ where: { status: "DRAFT" } }),
    prisma.orderCancellationRequest.count({ where: { status: "REQUESTED" } }),
    prisma.orderBoosterChangeRequest.count({ where: { status: "REQUESTED" } }),
    prisma.orderCompletionRequest.count({ where: { status: { in: ["PENDING", "DISPUTED"] } } }),
    prisma.boosterProfile.count({ where: { verificationStatus: { in: ["PENDING", "UNDER_REVIEW"] } } }),
    prisma.boosterFine.count({ where: { status: "APPEALED" } }),
    prisma.accountDeletionRequest.count({ where: { status: "REQUESTED" } }),
    prisma.boosterPayout.count({ where: { status: { in: ["REQUESTED", "APPROVED", "PROCESSING"] } } }),
    prisma.boosterEarning.count({ where: { status: "PENDING_REVIEW" } }),
    // Only completed orders can be released (EARNING_RELEASE_POLICY).
    prisma.boosterEarning.count({ where: { status: "PENDING", order: { status: "COMPLETED" } } }),
    paymentsNeedingReview(),
    ticketsWaitingForAdmin(),
    prisma.chatModerationFlag.count({ where: { reviewedAt: null } }),
    prisma.affiliateWarning.count({ where: { status: "OPEN" } }),
    prisma.affiliateApplication.count({ where: { status: "PENDING" } }),
  ]);
  return {
    drafts, cancellations, boosterChanges, completions, applications, fineAppeals, deletions,
    payouts, earningsToSplit, earningsToRelease, paymentsToReview: payments.length, tickets: tickets.length, chatFlags, affiliateWarnings, affiliateApplications,
  };
});

/** Badge per tab: how many items in that tab wait for an admin. */
export function tabCounts(c: AdminQueueCounts): Record<AdminTab, number> {
  const orders = c.drafts + c.cancellations + c.boosterChanges + c.completions;
  const boosters = c.applications + c.fineAppeals + c.deletions;
  const finance = c.payouts + c.earningsToSplit + c.earningsToRelease + c.paymentsToReview + c.affiliateWarnings + c.affiliateApplications;
  const support = c.tickets + c.chatFlags;
  return { todo: orders + boosters + finance + support, orders, boosters, finance, support, more: 0 };
}

/** Sidebar badge per admin navigation item (lib/dashboard/navigation.ts ids). */
export async function adminNavBadges(): Promise<Record<string, number>> {
  const t = tabCounts(await adminQueueCounts());
  return { "admin-todo": t.todo, "admin-orders": t.orders, "admin-boosters": t.boosters, "admin-finance": t.finance, "admin-support": t.support };
}
