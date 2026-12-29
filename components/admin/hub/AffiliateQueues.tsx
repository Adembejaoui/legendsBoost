import { Link } from "@/i18n/navigation";
import { pendingApplications } from "@/lib/affiliates/applications";
import { openAffiliateWarnings } from "@/lib/affiliates/warnings";
import { getConfig } from "@/lib/config";
import { formatMoney } from "@/lib/money";
import { AffiliateApplicationActions, AffiliateWarningActions } from "@/components/finance/AffiliatesAdmin";
import { QueueSection, shortId } from "./QueueSection";

const item = "space-y-2 rounded-lg border border-white/10 bg-white/5 p-4 text-sm";

const WHY = {
  SAME_CARD: "Paid with the same card as another customer",
  SAME_GAME_ACCOUNT: "Same game account as another customer's order",
  SAME_INBOX: "Same email inbox as another customer of this affiliate",
};

/** Referred customers that look like a second account. */
export async function AffiliateWarningsSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const warnings = await openAffiliateWarnings();
  return (
    <QueueSection
      title="Suspicious affiliate orders"
      count={warnings.length}
      hideEmpty={hideEmpty}
      hint="A sign, not proof: families can share a card. Compare the two orders, then decide."
      empty="Nothing suspicious."
    >
      <ul className="space-y-3">
        {warnings.map((w) => {
          const earned = w.order.affiliateEntries.reduce((s, e) => s + e.amount, 0);
          return (
            <li key={w.id} className={item}>
              <p className="font-medium">{WHY[w.kind]}</p>
              <p className="text-zinc-400">
                Affiliate {w.affiliate.name} · customer {w.order.user.email} · order{" "}
                <Link href={`/dashboard/${w.orderId}`} className="font-mono text-violet-300 hover:underline">
                  {shortId(w.orderId)}
                </Link>{" "}
                · compare with{" "}
                <Link href={`/dashboard/${w.matchOrderId}`} className="font-mono text-violet-300 hover:underline">
                  {shortId(w.matchOrderId)}
                </Link>
                {earned > 0 ? ` · commission ${formatMoney(earned, w.order.affiliateEntries[0].currency)}` : " · no commission yet"}
              </p>
              <AffiliateWarningActions id={w.id} />
            </li>
          );
        })}
      </ul>
    </QueueSection>
  );
}

/** "Become an affiliate" forms waiting for a decision. */
export async function AffiliateApplicationsSection({ hideEmpty }: { hideEmpty?: boolean }) {
  const [applications, first, repeat] = await Promise.all([pendingApplications(), getConfig("affiliate_first_rate_bps"), getConfig("affiliate_repeat_rate_bps")]);
  return (
    <QueueSection title="Affiliate applications" count={applications.length} hideEmpty={hideEmpty} empty="No applications waiting.">
      <ul className="space-y-3">
        {applications.map((a) => (
          <li key={a.id} className={item}>
            <p>
              <span className="font-medium">{a.name}</span> <span className="text-zinc-400">· {a.email} · {a.createdAt.toISOString().slice(0, 10)}</span>
            </p>
            {/* The address was checked to be http(s) when the form was sent. */}
            <a href={a.channel} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-violet-300 hover:underline">
              {a.channel}
            </a>
            <p className="whitespace-pre-wrap break-words text-zinc-300">{a.message}</p>
            <AffiliateApplicationActions application={{ id: a.id, name: a.name, email: a.email, channel: a.channel }} firstPercent={first / 100} repeatPercent={repeat / 100} />
          </li>
        ))}
      </ul>
    </QueueSection>
  );
}
