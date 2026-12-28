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
import { duskDisplay, duskText } from '@/lib/fonts'
import '@/components/service-configurator/dusk.css'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { catalogText, gameCatalogText } from '@/lib/i18n/catalog'
import { getRequestCurrency } from '@/lib/currency/server'
import { pageMetadata } from '@/lib/seo/metadata'
import { seoOverride } from '@/lib/seo/page-overrides'
import { breadcrumbLd, faqLd, itemListLd } from '@/lib/seo/structured-data'
import { gamePath, servicePath } from '@/lib/seo/short-paths'
import { JsonLd } from '@/components/seo/JsonLd'
import { getOffersWithTemplate as offersFor } from '@/lib/catalog/catalog-utils'
import type { Game } from '@/types/game'
import { RankLadder, type LadderTier } from '@/components/game/RankLadder'
import { GameSection, OrderJourney, OrderPreview, PlayStyles, TrustStrip } from '@/components/game/GameSections'
import { getRankSystemsByGame } from '@/lib/catalog/rank-systems'

import { DUO_SERVICES } from '@/lib/catalog/duo'
import { applyIntro, copyPrice, gameCopy, sharedCopy, withPrice } from '@/lib/seo/english-copy'

/** Accent of the Dusk look, for the blocks that take their accent as a color value. */
const ACCENT = '#b9a5fa'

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
  const custom = seoOverride(locale, `/games/${game.slug}`)
  // SEO texts from the client PDFs (English 2026-12-22, German 2026-12-25); "From {price}" is the lowest live price.
  const copy = gameCopy(locale, game.slug)
  let description = custom?.description ?? seo('gameDescription', { game: game.name, services })
  if (copy?.description) {
    const prices = copy.description.includes('{price}')
      ? (await getStorefrontServices(game.slug, await getRequestCurrency()).catch(() => []))
          .flatMap((s) => (s.availability === 'available' && s.startingPrice ? [s.startingPrice] : []))
          .sort((a, b) => a.amount - b.amount)
      : []
    description = withPrice(copy.description, prices[0] ? copyPrice(prices[0], locale) : null)
  }
  return pageMetadata({
    title: copy?.title ?? custom?.title ?? seo('gameTitle', { game: game.name }),
    description,
    absoluteTitle: !!(copy?.title ?? custom),
    fullDescription: !!(copy?.description ?? custom),
    path: gamePath(game.slug),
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
  const ct = gameCatalogText(await getLocale(), gameSlug, null)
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
  const copy = gameCopy(locale, game.slug)
  const shared = sharedCopy(locale, game.slug)
  const seoGuide = gameSeo[game.slug]
  const guide = seoGuide
    ? { heading: copy?.heading ?? ct(seoGuide.heading), paragraphs: applyIntro(seoGuide.paragraphs.map((p) => ct(p)), copy) }
    : null
  const faqs = copy?.faq ?? (gameFaqs[game.slug] ?? []).map((f) => ({ question: ct(f.q), answer: ct(f.a) }))
  const tPage = await getTranslations('GamePage')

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
              { name: game.name, path: gamePath(game.slug) },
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
      <main className={`dusk ${duskDisplay.variable} ${duskText.variable} pt-24 sm:pt-26`}>
        <div className="sd-art" data-game={game.slug} aria-hidden>
          <Image src={game.image} alt="" width={1040} height={1291} sizes="(max-width: 820px) 640px, 1040px" loading="eager" fetchPriority="high" />
        </div>
        <div className="sd-steps">
          <CheckoutSteps current={2} gameSlug={game.slug} />
        </div>
        <section id="services" className="gs-in gs-top">
          <div className="gs-hero">
            <div>
              <div className="gs-eyebrow">
                {game.name}
              </div>
              <h1>{copy?.h1 ?? t('h1', { game: game.name })}</h1>
              <p className="sd-lead">
                {copy?.lead ?? `${ct(game.shortDescription)} ${tPage('servicesText')}`}
              </p>
            </div>
            <span className="sd-small">
              {t('availableCount', { available, total: entries.length })}
            </span>
          </div>
          <ServiceGrid game={game} entries={entries as never} storefront={storefront} />
        </section>

        {ladder.length > 1 && (
          <GameSection id="ladder" title={tPage('ladderTitle')} intro={tPage('ladderText', { game: game.name })}>
            <RankLadder tiers={ladder} accent={ACCENT} rankBoostHref={hasRankBoost ? servicePath(game.slug, 'rank-boost') : null} />
          </GameSection>
        )}

        <GameSection id="play-styles" title={tPage('waysTitle')} intro={tPage('waysText')}>
          <PlayStyles
            accent={ACCENT}
            hasVpn={game.slug === 'league-of-legends'}
            duoServices={duoServices}
            coachingHref={titleOf('coaching') ? servicePath(game.slug, 'coaching') : null}
            texts={shared}
          />
        </GameSection>

        <GameSection id="journey" title={tPage('journeyTitle')} intro={tPage('journeyText')}>
          <OrderJourney accent={ACCENT} />
        </GameSection>

        {ladder.length > 4 && hasRankBoost && (
          <GameSection id="order-page" title={tPage('previewTitle')} intro={tPage('previewText')}>
            <OrderPreview
              accent={ACCENT}
              gameName={game.name}
              serviceTitle={serviceTitle('rank-boost')!}
              from={ladder[3]}
              goal={ladder[4]}
            />
          </GameSection>
        )}

        <TrustStrip accent={ACCENT} />

        {guide ? (
          <section aria-labelledby="game-guide" className="gs">
            <div className="gs-in gs-faq">
              <h2 id="game-guide">
                {guide.heading}
              </h2>
              <div className="sd-prose">
                {guide.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <FaqAccordion
          faqs={faqs}
          eyebrow={t('faqEyebrow')}
          title={t('faqTitle')}
        />

        <RelatedGames games={otherGames} />
      </main>
      <SiteFooter />
    </>
  )
}
