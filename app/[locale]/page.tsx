import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { FinalCta, GameShowcase, HeroSection, HowItWorks, TrustSection } from '@/components/home/sections'
import { BoostGuideSection, FaqSection, LolIntroSection } from '@/components/home/lol-content'
import { JsonLd } from '@/components/seo/JsonLd'
import { games } from '@/lib/games'
import { getGamePurchaseLabel } from '@/lib/orders/order-eligibility'
import { pageMetadata } from '@/lib/seo/metadata'
import { routing, type Locale } from '@/i18n/routing'
import { faqLd, organizationLd, websiteLd } from '@/lib/seo/structured-data'
import { getHomeContent } from '@/lib/content/home'

type Params = Promise<{ locale: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale: (routing.locales as readonly string[]).includes(locale) ? (locale as Locale) : routing.defaultLocale, namespace: 'Site' })
  return pageMetadata({ title: t('defaultTitle'), description: t('description'), path: '/', locale, absoluteTitle: true })
}

export default async function Page({ params }: { params: Params }) {
  const raw = (await params).locale
  const locale: Locale = (routing.locales as readonly string[]).includes(raw) ? (raw as Locale) : routing.defaultLocale
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'Site' })
  const tHome = await getTranslations({ locale, namespace: 'Home' })
  const content = getHomeContent(locale)
  const faq = content.faq.flatMap((g) => g.items.map((item) => ({ question: item.q, answer: item.a.join(' ') })))
  const faqTitle = tHome.rich('faq.title', { br: () => <br />, muted: (chunks) => <span className="text-zinc-500">{chunks}</span> })
  return <>
          <JsonLd data={[organizationLd(t('description')), websiteLd(locale), faqLd(faq)]} />
          <SiteHeader />
          <main>
            <HeroSection />
            <GameShowcase labels={Object.fromEntries(games.map((g) => [g.slug, getGamePurchaseLabel(g.slug)]))} />
            <HowItWorks />
            <TrustSection />
            <LolIntroSection content={content} eyebrow={tHome('lol.eyebrow')} />
            <BoostGuideSection content={content} eyebrow={tHome('guide.eyebrow')} />
            <FaqSection content={content} eyebrow={tHome('faq.eyebrow')} title={faqTitle} />
            <FinalCta />
          </main>
          <SiteFooter />
        </>
}
