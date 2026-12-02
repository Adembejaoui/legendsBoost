import { redirect } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { getRoleHomePath } from "@/lib/dashboard/role-routing";
import { cashbackSettings, cashbackSummary } from "@/lib/cashback/service";
import { formatMoney } from "@/lib/money";
import { getLocale, getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

const KINDS = new Set(["EARN", "SPEND", "RELEASE", "EXPIRE", "REVERSE", "RETURN", "ADJUST"]);

/** Customer: cashback balance per currency and history (2026-11-24). */
export default async function CustomerCashbackPage() {
  const ctx = await getDashboardContext();
  if (!ctx) redirect("/login");
  if (ctx.user.role !== "CUSTOMER") redirect(getRoleHomePath(ctx.user.role));

  const [{ balances, history }, settings] = await Promise.all([cashbackSummary(ctx.user.id), cashbackSettings()]);
  const t = await getTranslations("Customer");
  const locale = await getLocale();
  const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  const rate = settings.rateBps / 100;
  const maxShare = settings.maxOrderBps / 100;

  return (
    <div className="space-y-6 text-white">
      <div>
        <h1 className="text-2xl font-bold">{t("cashbackTitle")}</h1>
        <p className="mt-1 max-w-2xl text-sm text-zinc-400">
          {t("cashbackIntro", { rate, maxShare, days: settings.expiryDays })}
        </p>
      </div>

      {balances.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/15 px-6 py-10 text-center">
          <p className="text-sm font-medium text-white">{t("cashbackNone")}</p>
          <p className="mt-1 text-sm text-zinc-400">{t("cashbackNoneText")}</p>
          <Link href="/games" className="mt-4 inline-block rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-400">
            {t("browseGames")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {balances.map((b) => (
            <div key={b.currency} className="rounded-xl border border-emerald-400/20 bg-gradient-to-b from-emerald-400/[0.08] to-transparent p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-300/80">{t("cashbackAvailable", { currency: b.currency })}</p>
              <p className="mt-1 text-3xl font-bold tracking-tight">{formatMoney(b.available, b.currency)}</p>
              {b.expiringSoon > 0 && b.nextExpiry ? (
                <p className="mt-1 text-xs text-amber-200">
                  {t("cashbackExpiring", { amount: formatMoney(b.expiringSoon, b.currency), date: date(b.nextExpiry) })}
                </p>
              ) : b.nextExpiry ? (
                <p className="mt-1 text-xs text-zinc-500">{t("cashbackNextExpiry", { date: date(b.nextExpiry) })}</p>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {history.length > 0 ? (
        <section className="overflow-hidden rounded-xl border border-white/10">
          <h2 className="border-b border-white/10 px-4 py-3 text-sm font-semibold">{t("cashbackHistory")}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-xs text-zinc-500">
                <tr>
                  <th className="px-4 py-2 font-medium">{t("colDate")}</th>
                  <th className="px-4 py-2 font-medium">{t("colWhat")}</th>
                  <th className="px-4 py-2 font-medium">{t("colOrder")}</th>
                  <th className="px-4 py-2 text-right font-medium">{t("colAmount")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="whitespace-nowrap px-4 py-2 text-zinc-400">{date(h.at)}</td>
                    <td className="px-4 py-2">
                      {KINDS.has(h.kind) ? t(`cashbackKind.${h.kind}` as Parameters<typeof t>[0]) : h.kind}
                      {h.note ? <span className="block text-xs text-zinc-500">{h.note}</span> : null}
                      {h.expiresAt ? <span className="block text-xs text-zinc-500">{t("cashbackExpires", { date: date(h.expiresAt) })}</span> : null}
                    </td>
                    <td className="px-4 py-2 font-mono text-xs">
                      {h.orderId ? (
                        <Link href={`/dashboard/${h.orderId}`} className="text-zinc-300 hover:text-white hover:underline">
                          #{h.orderId.slice(-8).toUpperCase()}
                        </Link>
                      ) : (
                        <span className="text-zinc-600">—</span>
                      )}
                    </td>
                    <td className={`whitespace-nowrap px-4 py-2 text-right font-semibold tabular-nums ${h.amount > 0 ? "text-emerald-300" : "text-zinc-300"}`}>
                      {h.amount > 0 ? "+" : "−"}
                      {formatMoney(Math.abs(h.amount), h.currency)}
                    </td>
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
