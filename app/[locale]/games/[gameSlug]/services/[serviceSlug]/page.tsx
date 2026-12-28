import { getOfferWithTemplate } from '@/lib/catalog/catalog-utils'
import { getRankSystemsByGame } from '@/lib/catalog/rank-systems'
import { getChampions } from '@/lib/catalog/champions'
import { getPurchaseStatus } from '@/lib/orders/order-eligibility'
import { getStorefrontService } from '@/lib/catalog/storefront'
import { getPriceTags } from '@/lib/pricing/price-tags'
import { ServiceSteps } from '@/components/checkout/ServiceSteps'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { ServiceConfiguratorNew } from '@/components/service-configurator/ServiceConfiguratorNew'
import { duskDisplay, duskText } from '@/lib/fonts'
import '@/components/service-configurator/dusk.css'
import '@/components/service-configurator/dusk-large.css'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { gameCatalogText, localizeField } from '@/lib/i18n/catalog'
import { getRequestCurrency } from '@/lib/currency/server'
import { pageMetadata } from '@/lib/seo/metadata'
import { gamePath, servicePath } from '@/lib/seo/short-paths'
import { serviceReviews } from '@/lib/reviews/service'
import { breadcrumbLd, faqLd, serviceLd } from '@/lib/seo/structured-data'
import { JsonLd } from '@/components/seo/JsonLd'
import { faqFor } from '@/lib/content/faqAC'
import { seoForService } from '@/lib/content/seoContent'
import { formatMoney } from '@/lib/money'
import { applyIntro, copyPrice, serviceCopy, sharedCopy, withPrice } from '@/lib/seo/english-copy'

interface ServicePageProps {
  params: Promise<{ gameSlug: string; serviceSlug: string }>
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { gameSlug, serviceSlug } = await params
  const entry = getOfferWithTemplate(gameSlug, serviceSlug)
  if (!entry) {
    return { title: (await getTranslations('Service'))('notFound') }
  }
  const locale = await getLocale()
  const ct = gameCatalogText(locale, gameSlug, serviceSlug)
  const t = await getTranslations('Seo')
  const storefront = await getStorefrontService(gameSlug, serviceSlug, await getRequestCurrency()).catch(() => null)
  const price = storefront?.availability === 'available' ? storefront.startingPrice : null
  const service = ct(entry.offer.title ?? entry.template.title)
  const description = ct(entry.offer.description ?? entry.template.description)
  // "LoL Coaching" already names the game: no "League of Legends" after it.
  const namesGame = [entry.game.name, entry.game.shortName, 'LoL', 'TFT'].some((n) => n && service.toLowerCase().split(/[\s-]+/).includes(n.toLowerCase())) || service.toLowerCase().includes(entry.game.name.toLowerCase())
  const title = namesGame ? t('serviceTitleOwn', { service }) : t('serviceTitle', { service, game: entry.game.name })
  const priceText = price ? formatMoney(price.amount, price.currency) : null
  const desc = priceText
    ? t('serviceDescriptionPrice', { description, price: priceText })
    : t('serviceDescription', { description })
  // SEO texts from the client PDFs (English 2026-12-22, German 2026-12-25).
  const copy = serviceCopy(locale, gameSlug, serviceSlug)
  const shownPrice = price ? copyPrice(price, locale) : null
  return {
    // One indexed address per service: the short one when it exists.
    ...pageMetadata({
      title: copy?.title ?? title,
      description: copy?.description ? withPrice(copy.description, shownPrice) : desc,
      absoluteTitle: !!copy?.title,
      fullDescription: !!copy?.description,
      path: servicePath(gameSlug, serviceSlug),
      locale,
    }),
  }
}

// Orderability depends on live prices and the Stripe mode: render per request.
export const dynamic = 'force-dynamic'

/** Checkout step 3 of 4: configure the order, see the server price, continue to Stripe. */
export default async function ServicePage({ params }: ServicePageProps) {
  const { gameSlug, serviceSlug } = await params
  const entry = getOfferWithTemplate(gameSlug, serviceSlug)
  if (!entry) {
    notFound()
  }

  const { game, offer, template } = entry
  // Shown texts in the visitor's language; keys and option values stay as they are.
  const ct = gameCatalogText(await getLocale(), gameSlug, serviceSlug)
  const rankSystems = getRankSystemsByGame(game.slug)
  const champions = getChampions()
  const eligibility = getPurchaseStatus(offer.gameSlug, offer.serviceSlug)
  const currency = await getRequestCurrency()
  const [storefront, priceTags] = await Promise.all([
    getStorefrontService(offer.gameSlug, offer.serviceSlug, currency),
    getPriceTags(offer.gameSlug, offer.serviceSlug, currency),
  ])
  // Orderable only when the server would accept it: catalog eligibility AND
  // an active price (an unpriced service no longer offers a dead-end button).
  const purchase = {
    orderable: eligibility.orderable && storefront?.availability !== 'unpriced',
    testMode: eligibility.testMode,
    reason: !eligibility.orderable ? 'unavailable' : storefront?.availability === 'unpriced' ? 'unpriced' : null,
  }

  // Pass only serializable data
  const gameSerializable = {
    slug: game.slug,
    name: game.name,
    accent: game.accent,
  }
  const offerSerializable = {
    gameSlug: offer.gameSlug,
    serviceSlug: offer.serviceSlug,
    title: offer.title && ct(offer.title),
    description: offer.description && ct(offer.description),
    availability: offer.availability,
    availabilityLabel: ct(purchase.orderable ? offer.availabilityLabel : 'Under review'),
    orderCapability: offer.orderCapability,
    complianceStatus: offer.complianceStatus,
    // Computed with the server's own eligibility rule, so the checkout
    // button matches what /api/orders will accept.
    purchase,
    fields: offer.fields.map((f) => localizeField(f, ct)),
    pricing: offer.pricing,
    // Real surcharges of extras / modes from the active admin price.
    priceTags,
  }
  const templateSerializable = {
    slug: template.slug,
    title: ct(template.title),
    description: ct(template.description),
    category: template.category,
  }

  const locale = await getLocale()
  const seo = await getTranslations('Seo')
  const tService = await getTranslations('Service')
  const serviceName = ct(offer.title ?? template.title)
  const path = servicePath(game.slug, offer.serviceSlug)
  // Customer reviews (2026-12-02); a database error only hides the section.
  const reviews = await serviceReviews(game.slug, offer.serviceSlug).catch(() => null)
  const seoText = seoForService(game.slug, offer.serviceSlug)
  const copy = serviceCopy(locale, game.slug, offer.serviceSlug)
  const faqs = copy?.faq ?? faqFor(game.slug, offer.serviceSlug).map((f) => ({ question: ct(f.question), answer: ct(f.answer) }))
  const guide = seoText
    ? {
        heading: copy?.heading ?? ct(seoText.heading),
        paragraphs: applyIntro(seoText.paragraphs.map((p) => ct(p)), copy),
        included: copy?.included ?? seoText.included.map((i) => ct(i)),
      }
    : null
  const pageText = { h1: copy?.h1 ?? null, lead: copy?.lead ?? null, whyExtra: copy?.whyExtra ?? null, shared: sharedCopy(locale, game.slug, offer.serviceSlug), steps: copy?.steps ?? null }

  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(
            [
              { name: seo('home'), path: '/' },
              { name: tService('games'), path: '/games' },
              { name: game.name, path: gamePath(game.slug) },
              { name: serviceName, path },
            ],
            locale,
          ),
          serviceLd({
            name: serviceName,
            description: ct(offer.description ?? template.description),
            gameName: game.name,
            path,
            locale,
            price: storefront?.availability === 'available' ? storefront.startingPrice : null,
          }),
          faqLd(faqs),
        ]}
      />
      <SiteHeader />
      <main className={`dusk ${duskDisplay.variable} ${duskText.variable} pb-20 pt-24 sm:pt-26`} data-service={`${game.slug}/${offer.serviceSlug}`}>
        {/* No game art behind the LoL Rank Boost page (client request 2026-12-28). */}
        {!(game.slug === 'league-of-legends' && offer.serviceSlug === 'rank-boost') && (
          <div className="sd-art" data-game={game.slug} aria-hidden>
            <Image src={game.image} alt="" width={1040} height={1291} sizes="(max-width: 820px) 640px, 1040px" loading="eager" fetchPriority="high" />
          </div>
        )}
        <div className="sd-steps">
          <ServiceSteps gameSlug={game.slug} serviceSlug={offer.serviceSlug} />
        </div>
        <ServiceConfiguratorNew
          game={gameSerializable}
          offer={offerSerializable as any}
          template={templateSerializable}
          rankSystems={rankSystems}
          champions={champions}
          reviews={reviews}
          guide={guide}
          pageText={pageText}
          faqs={faqs}
        />
      </main>
      <SiteFooter />
    </>
  )
}
