import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { verifyEmailUnsubscribe, verifyUnsubscribe } from "@/lib/email/marketing";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Unsubscribe");
  return { title: t("metaTitle"), robots: { index: false }, referrer: "no-referrer" };
}
export const dynamic = "force-dynamic";

type SP = { u?: string | string[]; e?: string | string[]; t?: string | string[]; done?: string | string[] };
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

/**
 * Link at the bottom of marketing emails. Opening it changes nothing (mail
 * scanners open links): the customer confirms with the button.
 */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const u = one(sp.u);
  // Extra address without an account (typed in by an admin).
  const e = u ? undefined : one(sp.e);
  const tok = one(sp.t);
  const done = one(sp.done);
  const valid = u ? verifyUnsubscribe(u, tok) : verifyEmailUnsubscribe(e, tok);
  const t = await getTranslations("Unsubscribe");

  const state = !valid || done === "error" ? "error" : done === "unsubscribed" ? "unsubscribed" : done === "resubscribed" ? "resubscribed" : "ask";
  const title = { error: t("errorTitle"), unsubscribed: t("doneTitle"), resubscribed: t("resubscribedTitle"), ask: t("title") }[state];

  const form = (resubscribe: boolean, label: string, cls: string) => (
    <form method="post" action="/api/email/unsubscribe">
      {u ? <input type="hidden" name="u" value={u} /> : <input type="hidden" name="e" value={e} />}
      <input type="hidden" name="t" value={tok} />
      {resubscribe ? <input type="hidden" name="resubscribe" value="1" /> : null}
      <button type="submit" className={cls}>
        {label}
      </button>
    </form>
  );

  return (
    <AuthShell title={title} subtitle={t("subtitle")} sideHeading={t("sideHeading")} sideNote={t("sideNote")}>
      <div className="space-y-4 text-sm">
        {state === "error" ? (
          <p className="rounded-lg border border-amber-400/30 bg-amber-500/10 p-4 text-amber-100">{t("error")}</p>
        ) : state === "ask" ? (
          form(false, t("button"), "w-full rounded-lg bg-[#C8AA6E] px-4 py-3 font-semibold text-[#0A0E14] hover:bg-[#d8bc82]")
        ) : state === "unsubscribed" ? (
          <>
            <p className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-4 text-emerald-100">{t("done")}</p>
            {form(true, t("resubscribe"), "text-zinc-400 underline hover:text-white")}
          </>
        ) : (
          <p className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-4 text-emerald-100">{t("resubscribed")}</p>
        )}
        <Link href="/" className="inline-block text-[#C8AA6E] hover:underline">
          {t("home")}
        </Link>
      </div>
    </AuthShell>
  );
}
