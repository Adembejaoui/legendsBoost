import { requireAffiliate } from "@/lib/affiliates/dashboard";
import { AFFILIATE_RULES_VERSION } from "@/lib/affiliates/rules";
import { AffiliateRules } from "@/components/affiliates/AffiliateRules";
import { AcceptRules } from "@/components/affiliates/AffiliateSettings";
import { card, PageTitle, shortDay } from "@/components/affiliates/AffiliateUi";

export const dynamic = "force-dynamic";

export default async function AffiliateRulesPage() {
  const { affiliate } = await requireAffiliate({ beforeRules: true });
  const accepted = affiliate.rulesVersion === AFFILIATE_RULES_VERSION;
  return (
    <div className="space-y-6">
      <PageTitle title="Affiliate rules">
        {accepted && affiliate.rulesAcceptedAt
          ? `You accepted these rules on ${shortDay(affiliate.rulesAcceptedAt)}.`
          : affiliate.rulesVersion
            ? "We updated the rules. Please read and accept them to go on."
            : "Please read and accept the rules to open your dashboard."}
      </PageTitle>
      <section className={`${card} space-y-6`}>
        <AffiliateRules />
        {accepted ? null : <AcceptRules version={AFFILIATE_RULES_VERSION} />}
      </section>
    </div>
  );
}
