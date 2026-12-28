import { duskDisplay, duskText } from '@/lib/fonts'
import '@/components/service-configurator/dusk.css'
import Image from 'next/image'
import type { Game } from '@/types/game'
import { getGames } from '@/lib/games'
import { getAvailableServiceCounts } from '@/lib/catalog/storefront'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { CheckoutSteps } from '@/components/checkout/CheckoutSteps'
import { ArrowRight } from 'lucide-react'
import { Link } from "@/i18n/navigation";
import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { useTranslations } from 'next-intl'
import { catalogText } from '@/lib/i18n/catalog'
import { pageMetadata } from '@/lib/seo/metadata'
import { gamePath } from '@/lib/seo/short-paths'
import { sharedCopy } from '@/lib/seo/english-copy'
import { GamesSeoContent } from '@/components/games/GamesSeoContent'
import { FaqAccordion } from '@/components/game/faq-accordion'
import { JsonLd } from '@/components/seo/JsonLd'
import { faqLd } from '@/lib/seo/structured-data'
import { GameSection, OrderJourney, PlayStyles, TrustStrip } from '@/components/game/GameSections'

/** Accent of the Dusk look, for the blocks that take their accent as a color value. */
const ACCENT = '#b9a5fa'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('Games')
  const locale = await getLocale()
  // Polish and Russian: the PDF's own description, kept whole.
  return pageMetadata({ title: t('metaTitle'), description: t('metaDescription'), path: '/games', locale, fullDescription: ['pl', 'ru'].includes(locale) })
}

// Service counts depend on live prices and the Stripe mode: render per request.
export const dynamic = 'force-dynamic'

/** Checkout step 1 of 4: choose a game. Selecting a card goes straight to step 2. */
export default async function GamesPage() {
  const games = getGames()
  const counts = await getAvailableServiceCounts()
  const t = await getTranslations('Games')
  const ct = catalogText(await getLocale())
  const tPage = await getTranslations('GamesPage')
  const tGame = await getTranslations('GamePage')
  const tFaq = await getTranslations('Game')
  const faqs = ([1, 2, 3, 4, 5] as const).map((n) => ({ question: tPage(`faq${n}Q`), answer: tPage(`faq${n}A`) }))

  return (
    <>
      <JsonLd data={[faqLd(faqs)]} />
      <SiteHeader />
      <main className={`dusk ${duskDisplay.variable} ${duskText.variable} pt-24 sm:pt-26`}>
        <div className="sd-art" data-game="all" aria-hidden>
          <Image src="/images/hero-esports.webp" alt="" width={1376} height={768} sizes="(max-width: 820px) 900px, 1376px" loading="eager" fetchPriority="high" />
        </div>
        <div className="sd-steps">
          <CheckoutSteps current={1} />
        </div>
        <section className="gs-in gs-top">
          <div className="gs-hero">
            <div>
              <h1>{t('title')}</h1>
              <p className="sd-lead">{t('text')}</p>
            </div>
          </div>
          <div className="gd-grid gd-games">
            {games.map((game) => (
              <GameChoiceCard key={game.slug} game={{ ...game, description: ct(game.description) }} count={counts[game.slug]} />
            ))}
          </div>
        </section>

        <div>
          <GameSection id="about-games" title={tPage('seoTitle')}>
            <GamesSeoContent />
          </GameSection>
          <GameSection id="play-styles" title={tGame('waysTitle')} intro={tGame('waysText')}>
            <PlayStyles accent={ACCENT} hasVpn={false} duoServices={[]} coachingHref={null} texts={sharedCopy(await getLocale(), null)} />
          </GameSection>
          <GameSection id="journey" title={tGame('journeyTitle')} intro={tGame('journeyText')}>
            <OrderJourney accent={ACCENT} />
          </GameSection>
          <TrustStrip accent={ACCENT} />
          <FaqAccordion faqs={faqs} eyebrow={tFaq('faqEyebrow')} title={tPage('faqTitle')} />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}

function GameChoiceCard({ game, count }: { game: Game; count: number | null | undefined }) {
  const t = useTranslations('Games')
  const countLabel = count == null ? t('viewServices') : count === 0 ? t('noServices') : t('servicesAvailable', { count })
  return (
    <Link
      href={gamePath(game.slug)}
      className="gd-card"
      aria-label={t('chooseAria', { name: game.name, count: countLabel })}
    >
      <div className="gd-pic">
        <Image src={game.image} alt="" width={928} height={1152} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 400px" loading="eager" />
      </div>
      <div className="gd-body">
        <h2>{game.name}</h2>
        <p>{game.description}</p>
        <div className="gd-buy">
          <span className="sd-small">{countLabel}</span>
          <span className="gd-go">
            {t('choose')}
            <ArrowRight className="size-4" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  )
}
