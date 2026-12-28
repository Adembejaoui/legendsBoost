import type { GameDefinition } from '@/types/catalog'
import type { GameServiceOffer } from '@/types/catalog'
import type { ServiceTemplate } from '@/types/catalog'
import Image from 'next/image'
import { formatMoney } from '@/lib/money'
import { AVAILABILITY_LABEL, type StorefrontService } from '@/lib/catalog/storefront-types'
import { ArrowRight } from 'lucide-react'
import { Link } from "@/i18n/navigation";
import { useTranslations } from 'next-intl'
import { useCatalogText } from '@/lib/i18n/catalog'
import { servicePath } from '@/lib/seo/short-paths'

interface ServiceCardProps {
  offer: GameServiceOffer
  template: ServiceTemplate
  game: GameDefinition
  /** Live status and starting price (server-computed). */
  storefront?: StorefrontService
}

/**
 * Checkout step 2 card. The whole card selects the service (client-side
 * navigation to step 3). Services that cannot be bought right now stay
 * visible with their status, but are not a dead-end link.
 */
export function ServiceCard({ offer, template, game, storefront }: ServiceCardProps) {
  const t = useTranslations('Game')
  const ct = useCatalogText()
  const title = offer.title ?? template.title
  const availability = storefront?.availability ?? 'unknown'
  const selectable = availability === 'available' || availability === 'unknown'
  const price = storefront?.startingPrice
  const body = (
    <>
      {/* One picture per service, without words: public/images/services/<game>/<service>.webp */}
      <div className="gd-pic">
        <Image src={`/images/services/${game.slug}/${offer.serviceSlug}.webp`} alt="" width={800} height={450} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 610px" />
      </div>
      <div className="gd-body">
        <h3>{title}</h3>
        <span className="gd-badge" data-on={availability === 'available' || undefined}>
          {ct(AVAILABILITY_LABEL[availability])}
        </span>
        <p>{offer.description ?? template.description}</p>
        <div className="gd-buy">
          <span>
            {price ? (
              <>
                <span className="gd-from">{t('from')} </span>
                <span className="gd-price">{formatMoney(price.amount, price.currency)}</span>
              </>
            ) : null}
          </span>
          {selectable ? (
            <span className="gd-go">
              {t('select')}
              <ArrowRight className="size-4" aria-hidden />
            </span>
          ) : null}
        </div>
      </div>
    </>
  )
  if (!selectable) {
    return <article className="gd-card opacity-60" aria-disabled="true">{body}</article>
  }
  return (
    <Link
      href={servicePath(game.slug, offer.serviceSlug)}
      className="gd-card"
      aria-label={price ? t('selectAriaPrice', { title, price: formatMoney(price.amount, price.currency) }) : t('selectAria', { title })}
    >
      {body}
    </Link>
  )
}
