import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { AffiliateRules } from "@/components/affiliates/AffiliateRules";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { languageAlternates } from "@/lib/i18n/alternates";

export const dynamic = "force-dynamic";

// English only, like the other legal pages: not indexed.
export async function generateMetadata(): Promise<Metadata> {
  return { title: "Affiliate Rules — LegendsBoost", robots: { index: false, follow: true }, alternates: languageAlternates("/affiliate-rules", await getLocale()) };
}

export default function AffiliateRulesPage() {
  return (
    <>
      <SiteHeader />
      <main lang="en" dir="ltr" className="mx-auto min-h-[60dvh] max-w-2xl px-5 pb-16 pt-28">
        <h1 className="mb-6 text-3xl font-semibold tracking-tight text-white">Affiliate rules</h1>
        <AffiliateRules />
      </main>
      <SiteFooter />
    </>
  );
}
