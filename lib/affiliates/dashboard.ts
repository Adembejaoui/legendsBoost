// Server-only module.
/**
 * What an affiliate sees (2026-12-29): only their own numbers, found from the
 * signed-in user id. Nothing about who the customers are: no name, email or
 * order id, only the service, the amount paid and the commission.
 */
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getConfig } from "@/lib/config";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getRoleHomePath } from "@/lib/dashboard/role-routing";
import { AFFILIATE_RULES_VERSION } from "./rules";
import { balancesOf } from "./service";

const DAY = 86_400_000;
const PAGE = 50;

/** The signed-in affiliate, or a redirect to where the visitor belongs. Until they accept the current rules, only the pages that pass `beforeRules` open. */
export async function requireAffiliate(opts: { beforeRules?: boolean } = {}) {
  const ctx = await getDashboardContext();
  if (!ctx) redirect("/login?callbackUrl=%2Fdashboard%2Faffiliate");
  if (ctx.user.role !== "AFFILIATE") redirect(getRoleHomePath(ctx.user.role));
  const affiliate = await prisma.affiliate.findUnique({
    where: { userId: ctx.user.id },
    select: { id: true, name: true, slug: true, status: true, firstRateBps: true, repeatRateBps: true, rulesVersion: true, rulesAcceptedAt: true, commissionEmails: true, coupon: { select: { code: true, percentBps: true } } },
  });
  if (!affiliate) throw new Error("Affiliate account without affiliate record");
  if (!opts.beforeRules && affiliate.rulesVersion !== AFFILIATE_RULES_VERSION) redirect("/dashboard/affiliate/rules");
  return { user: ctx.user, affiliate };
}

export async function affiliateBalances(affiliateId: string, now = new Date()) {
  const entries = await prisma.affiliateEntry.findMany({
    where: { affiliateId },
    select: { kind: true, amount: true, currency: true, orderId: true, availableAt: true, baseAmount: true },
  });
  return balancesOf(entries, now);
}

/** Clicks per day for the last 30 days (UTC, today included), and the orders they brought. */
export async function affiliateActivity(affiliateId: string, now = new Date()) {
  const today = new Date(now.toISOString().slice(0, 10)).getTime();
  const since = new Date(today - 29 * DAY);
  const [rows, paidOrders, inProgress] = await Promise.all([
    prisma.affiliateClickDay.findMany({ where: { affiliateId, day: { gte: since } }, select: { day: true, clicks: true } }),
    prisma.affiliateReferral.count({ where: { affiliateId, voidedAt: null, order: { paymentVerifiedAt: { gte: since } } } }),
    prisma.affiliateReferral.count({ where: { affiliateId, voidedAt: null, order: { paymentVerifiedAt: { not: null }, status: { notIn: ["COMPLETED", "CANCELLED"] } } } }),
  ]);
  const byDay = new Map(rows.map((r) => [r.day.toISOString().slice(0, 10), r.clicks]));
  const days = Array.from({ length: 30 }, (_, i) => {
    const day = new Date(since.getTime() + i * DAY).toISOString().slice(0, 10);
    return { day, clicks: byDay.get(day) ?? 0 };
  });
  return { days, clicks: days.reduce((s, d) => s + d.clicks, 0), paidOrders, inProgress };
}

/** Commission history, newest first. */
export async function affiliateCommissions(affiliateId: string, opts: { page?: number; take?: number } = {}, now = new Date()) {
  const take = opts.take ?? PAGE;
  const where = { affiliateId, kind: { in: ["EARN" as const, "REVERSE" as const] } };
  const total = await prisma.affiliateEntry.count({ where });
  const pages = Math.max(1, Math.ceil(total / take));
  const page = Math.min(Math.max(1, opts.page ?? 1), pages);
  const rows = await prisma.affiliateEntry.findMany({
    where,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    skip: (page - 1) * take,
    take,
    select: { id: true, kind: true, amount: true, currency: true, rateBps: true, baseAmount: true, availableAt: true, createdAt: true, order: { select: { gameSlug: true, serviceSlug: true } } },
  });
  return {
    page,
    pages,
    rows: rows.map(({ order, availableAt, ...r }) => ({
      ...r,
      service: [order?.gameSlug, order?.serviceSlug].filter(Boolean).join(" "),
      /** Commission still locked until then, else null. */
      lockedUntil: availableAt && availableAt > now ? availableAt : null,
    })),
  };
}

export function affiliatePayouts(affiliateId: string) {
  return prisma.affiliatePayout.findMany({
    where: { affiliateId },
    orderBy: { paidAt: "desc" },
    take: 100,
    select: { id: true, amount: true, currency: true, method: true, methodHint: true, externalReference: true, paidAt: true, voidedAt: true },
  });
}

export async function affiliateRules() {
  const [enabled, repeatDays, holdDays] = await Promise.all([getConfig("affiliate_enabled"), getConfig("affiliate_repeat_days"), getConfig("affiliate_hold_days")]);
  return { enabled, repeatDays, holdDays };
}
