import { getGames } from "@/lib/catalog/games";
import { emailConfigured } from "@/lib/email/send";
import { MARKETING_AUDIENCES, audienceLabel, listCampaigns } from "@/lib/email/marketing";
import { MarketingComposer } from "./MarketingComposer";

/** Admin: marketing emails to many customers (2026-12-18). */
export async function MarketingView() {
  const campaigns = await listCampaigns();
  return (
    <div className="max-w-4xl space-y-6">
      <MarketingComposer
        audiences={{ ...MARKETING_AUDIENCES }}
        games={getGames().map((g) => ({ slug: g.slug, name: g.name }))}
        configured={emailConfigured()}
      />
      <section className="space-y-3">
        <h2 className="text-base font-semibold">Sent campaigns</h2>
        {campaigns.length === 0 ? (
          <p className="rounded-lg border border-dashed border-white/10 p-8 text-center text-sm text-zinc-500">No marketing email sent yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-start text-xs uppercase tracking-wide text-zinc-400">
                  <th className="px-3 py-2 text-start">Subject</th>
                  <th className="px-3 py-2 text-start">Audience</th>
                  <th className="px-3 py-2 text-start">Sent</th>
                  <th className="px-3 py-2 text-start">Date</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => (
                  <tr key={c.id} className="border-b border-white/[0.06] align-top">
                    <td className="px-3 py-2 font-medium">{c.subject}</td>
                    <td className="px-3 py-2 text-zinc-400">{audienceLabel(c.audience, c.extraCount)}</td>
                    <td className="px-3 py-2">
                      <span className="text-white">
                        {c.progress.sent} / {c.recipientCount}
                      </span>
                      {c.progress.pending > 0 ? <span className="ms-2 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-300">{c.progress.pending} waiting</span> : null}
                      {c.progress.failed > 0 ? <span className="ms-2 rounded-full bg-rose-500/15 px-2 py-0.5 text-xs text-rose-300">{c.progress.failed} failed</span> : null}
                    </td>
                    <td className="px-3 py-2 text-zinc-400">{c.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="text-xs text-zinc-500">Customers who unsubscribe after a campaign is queued are skipped. Failed emails can be put back in the queue with “Requeue failed” in Finance → Overview.</p>
      </section>
    </div>
  );
}
