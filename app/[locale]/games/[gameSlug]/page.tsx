import type { GameDefinition } from '@/types/catalog'
import { getGame, getGames } from '@/lib/catalog/games'
import { getOffersWithTemplate } from '@/lib/catalog/catalog-utils'
import { getStorefrontServices } from '@/lib/catalog/storefront'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { CheckoutSteps } from '@/components/checkout/CheckoutSteps'
import { ServiceGrid } from '@/components/games/ServiceGrid'
import { FaqAccordion } from '@/components/game/faq-accordion'
import { RelatedGames } from '@/components/game/related-games'
import { gameFaqs } from '@/lib/game-faqs'
import { gameSeo } from '@/lib/content/seoContent'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { catalogText } from '@/lib/i18n/catalog'
import { getRequestCurrency } from '@/lib/currency/server'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbLd, faqLd, itemListLd } from '@/lib/seo/structured-data'
import { servicePath } from '@/lib/seo/short-paths'
import { JsonLd } from '@/components/seo/JsonLd'
import { getOffersWithTemplate as offersFor } from '@/lib/catalog/catalog-utils'
import type { Game } from '@/types/game'
import { GameHero } from '@/components/game/GameHero'
import { RankLadder, type LadderTier } from '@/components/game/RankLadder'
import { GameSection, OrderJourney, OrderPreview, PlayStyles, TrustStrip } from '@/components/game/GameSections'
import { getRankSystemsByGame } from '@/lib/catalog/rank-systems'
import { formatMoney } from '@/lib/money'

// Services you can also order as Duo (you play with the booster, no login shared).
const DUO_SERVICES: Record<string, string[]> = {
  'league-of-legends': ['rank-boost', 'win-boost', 'placement-boost', 'arena-boost'],
  valorant: ['rank-boost', 'unrated-matches'],
  'teamfight-tactics': ['double-up-boost'],
}

interface GamePageProps {
  params: Promise<{ gameSlug: string }>
}

// Status and starting prices come from live prices and the Stripe mode.
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { gameSlug } = await params
  const game = getGame(gameSlug)
  const t = await getTranslations('Game')
  if (!game) {
    return { title: t('notFound') }
  }
  const locale = await getLocale()
  const ct = catalogText(locale)
  const seo = await getTranslations('Seo')
  // The first services only: the description must fit in search results.
  const services = offersFor(gameSlug)
    .slice(0, 4)
    .map(({ offer, template }) => ct(offer.title ?? template.title))
    .join(', ')
  return pageMetadata({
    title: seo('gameTitle', { game: game.name }),
    description: seo('gameDescription', { game: game.name, services }),
    path: `/games/${game.slug}`,
    locale,
  })
}

/** Checkout step 2 of 4: choose a service of the selected game. */
export default async function GamePage({ params }: GamePageProps) {
  const { gameSlug } = await params
  const game: GameDefinition | undefined = getGame(gameSlug)
  if (!game) {
    notFound()
  }

  const t = await getTranslations('Game')
  const ct = catalogText(await getLocale())
  const entries = getOffersWithTemplate(gameSlug).map(({ offer, template }) => ({
    offer: { ...offer, title: offer.title && ct(offer.title), description: offer.description && ct(offer.description) },
    template: { ...template, title: ct(template.title), description: ct(template.description) },
  }))
  const storefront = await getStorefrontServices(gameSlug, await getRequestCurrency())
  const available = storefront.filter((s) => s.availability === 'available').length
  const otherGames: Game[] = getGames()
    .filter((gameItem) => gameItem.slug !== game.slug)
    .map((g) => ({ ...g, description: ct(g.description) })) as unknown as Game[]

  const locale = await getLocale()
  const seo = await getTranslations('Seo')
  const tService = await getTranslations('Service')
  const guide = gameSeo[game.slug]
  const faqs = (gameFaqs[game.slug] ?? []).map((f) => ({ question: ct(f.q), answer: ct(f.a) }))
  const tPage = await getTranslations('GamePage')

  // Lowest live starting price (all services share the request currency).
  const prices = storefront.filter((s) => s.availability === 'available' && s.startingPrice).map((s) => s.startingPrice!)
  const cheapest = prices.length ? prices.reduce((a, b) => (b.amount < a.amount ? b : a)) : null
  const titleOf = (slug: string) => entries.find((e) => e.offer.serviceSlug === slug)
  const serviceTitle = (slug: string) => {
    const e = titleOf(slug)
    return e ? (e.offer.title ?? e.template.title) : null
  }
  const ladder: LadderTier[] = (getRankSystemsByGame(game.slug)[0]?.tiers ?? [])
    .filter((tier) => tier.iconSrc)
    .map((tier) => ({
      id: tier.id,
      name: ct(tier.name),
      icon: tier.iconSrc!,
      divisions: tier.divisions?.length ?? 0,
    }))
  const hasRankBoost = !!titleOf('rank-boost')
  const duoServices = (DUO_SERVICES[game.slug] ?? [])
    .filter((slug) => titleOf(slug))
    .map((slug) => ({ title: serviceTitle(slug)!, href: servicePath(game.slug, slug) }))

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(
            [
              { name: seo('home'), path: '/' },
              { name: tService('games'), path: '/games' },
              { name: game.name, path: `/games/${game.slug}` },
            ],
            locale,
          ),
          faqLd(faqs),
          itemListLd(
            seo('gameTitle', { game: game.name }),
            offersFor(game.slug).map(({ offer, template }) => ({ name: ct(offer.title ?? template.title), path: servicePath(game.slug, offer.serviceSlug) })),
            locale,
          ),
        ]}
      />
      <SiteHeader />
      <main className="pt-24 sm:pt-28">
        <CheckoutSteps current={2} gameSlug={game.slug} />
        <GameHero
          game={game}
          title={t('h1', { game: game.name })}
          description={ct(game.shortDescription) + ' ' + tPage('heroText', { game: game.name })}
          fromPrice={cheapest ? formatMoney(cheapest.amount, cheapest.currency) : null}
          serviceCount={entries.length}
        />
        <section id="services" className="mx-auto mt-10 max-w-7xl scroll-mt-24 px-5 pb-20 sm:px-8 lg:px-10">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{tPage('servicesTitle')}</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">{tPage('servicesText')}</p>
            </div>
            <span className="text-sm text-zinc-500">
              {t('availableCount', { available, total: entries.length })}
            </span>
          </div>
          <ServiceGrid game={game} entries={entries as never} storefront={storefront} />
        </section>

        {ladder.length > 1 && (
          <GameSection id="ladder" title={tPage('ladderTitle')} intro={tPage('ladderText', { game: game.name })}>
            <RankLadder tiers={ladder} accent={game.accent} rankBoostHref={hasRankBoost ? servicePath(game.slug, 'rank-boost') : null} />
          </GameSection>
        )}

        <GameSection id="play-styles" title={tPage('waysTitle')} intro={tPage('waysText')}>
          <PlayStyles
            accent={game.accent}
            hasVpn={game.slug === 'league-of-legends'}
            duoServices={duoServices}
            coachingHref={titleOf('coaching') ? servicePath(game.slug, 'coaching') : null}
          />
        </GameSection>

        <GameSection id="journey" title={tPage('journeyTitle')} intro={tPage('journeyText')}>
          <OrderJourney accent={game.accent} />
        </GameSection>

        {ladder.length > 4 && hasRankBoost && (
          <GameSection id="order-page" title={tPage('previewTitle')} intro={tPage('previewText')}>
            <OrderPreview
              accent={game.accent}
              gameName={game.name}
              serviceTitle={serviceTitle('rank-boost')!}
              from={ladder[3]}
              goal={ladder[4]}
            />
          </GameSection>
        )}

        <TrustStrip accent={game.accent} />

        {guide ? (
          <section aria-labelledby="game-guide" className="border-t border-white/[0.06]">
            <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.75fr_1.25fr] lg:px-10">
              <h2 id="game-guide" className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {ct(guide.heading)}
              </h2>
              <div className="max-w-[70ch] space-y-4 text-sm leading-7 text-zinc-400 sm:text-base sm:leading-8">
                {guide.paragraphs.map((p) => (
                  <p key={p}>{ct(p)}</p>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <FaqAccordion
          gameFaqs={(gameFaqs[game.slug] ?? []).map((f) => ({ q: ct(f.q), a: ct(f.a) }))}
          eyebrow={t('faqEyebrow')}
          title={t('faqTitle')}
        />

        <RelatedGames games={otherGames} />
      </main>
      <SiteFooter />
    </>
  )
}
