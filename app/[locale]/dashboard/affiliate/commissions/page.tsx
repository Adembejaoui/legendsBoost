import { Link } from "@/i18n/navigation";
import { affiliateCommissions, requireAffiliate } from "@/lib/affiliates/dashboard";
import { card, CommissionTable, PageTitle } from "@/components/affiliates/AffiliateUi";

export const dynamic = "force-dynamic";

export default async function AffiliateCommissionsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { affiliate } = await requireAffiliate();
  const { rows, page, pages } = await affiliateCommissions(affiliate.id, { page: Math.floor(Number((await searchParams).page)) || 1 });
  const link = "text-violet-300 hover:underline";
  return (
    <div className="space-y-6">
      <PageTitle title="Commissions">Every order that earned you commission, and what was taken back after a refund or because an order did not follow the rules.</PageTitle>
      <section className={card}>
        <CommissionTable rows={rows} />
        {pages > 1 ? (
          <nav aria-label="Pages" className="mt-4 flex items-center gap-4 text-sm text-zinc-400">
            {page > 1 ? (
              <Link href={`/dashboard/affiliate/commissions?page=${page - 1}`} className={link}>
                Newer
              </Link>
            ) : null}
            <span>
              Page {page} of {pages}
            </span>
            {page < pages ? (
              <Link href={`/dashboard/affiliate/commissions?page=${page + 1}`} className={link}>
                Older
              </Link>
            ) : null}
          </nav>
        ) : null}
      </section>
    </div>
  );
}
