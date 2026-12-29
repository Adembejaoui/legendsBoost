import { requireAffiliate } from "@/lib/affiliates/dashboard";
import { ChangePasswordCard } from "@/components/account/ChangePasswordCard";
import { DeleteAccountCard } from "@/components/account/DeleteAccountCard";
import { CommissionEmails } from "@/components/affiliates/AffiliateSettings";
import { card, PageTitle } from "@/components/affiliates/AffiliateUi";

export const dynamic = "force-dynamic";

export default async function AffiliateProfilePage() {
  const { user, affiliate } = await requireAffiliate({ beforeRules: true });
  const rows = [
    ["Name", affiliate.name],
    ["Email", user.email ?? ""],
    ["Link name", affiliate.slug],
  ];
  return (
    <div className="space-y-6">
      <PageTitle title="Profile">To change your name, email, link or code, contact support.</PageTitle>
      <section className={card}>
        <dl className="space-y-2 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex flex-wrap justify-between gap-2">
              <dt className="text-zinc-400">{k}</dt>
              <dd className="break-all text-white">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className={card}>
        <CommissionEmails initial={affiliate.commissionEmails} />
      </section>
      <ChangePasswordCard />
      <DeleteAccountCard />
    </div>
  );
}
