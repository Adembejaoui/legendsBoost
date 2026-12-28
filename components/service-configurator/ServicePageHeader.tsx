'use client'

import type { GameDefinition } from '@/types/catalog'
import type { GameServiceOffer } from '@/types/catalog'
import type { ServiceTemplate } from '@/types/catalog'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { getServiceTemplate } from '@/lib/catalog/service-templates'
import { gamePath } from '@/lib/seo/short-paths'
import { useTranslations } from 'next-intl'

interface ServicePageHeaderProps {
  game: GameDefinition
  offer: GameServiceOffer
  template: ServiceTemplate
  /** H1 written for this page (English SEO texts); null = the generated one. */
  heading?: string | null
  /** Text under the H1 written for this page; null = the service description. */
  lead?: string | null
}

export function ServicePageHeader({ game, offer, template, heading: customHeading = null, lead = null }: ServicePageHeaderProps) {
  const t = useTranslations('Service')
  const title = offer.title ?? template.title
  // Heading with the game for search engines ("Net Win Boost League of Legends"),
  // unless the name already says it ("LoL Coaching"); same rule as the page title.
  const words = title.toLowerCase().split(/[\s-]+/)
  const namesGame =
    [game.name, game.shortName, 'LoL', 'TFT'].some((n) => n && words.includes(n.toLowerCase())) ||
    title.toLowerCase().includes(game.name.toLowerCase())
  const heading = customHeading ?? (namesGame ? title : t('h1', { service: title, game: game.name }))

  return (
    <div className="sd-head">
      <Breadcrumb
        items={[
          { label: t('games'), href: '/games' },
          { label: game.name, href: gamePath(game.slug) },
          { label: title },
        ]}
      />
      <h1>{heading}</h1>
      <p className="sd-lead">{lead ?? offer.description ?? template.description}</p>
    </div>
  )
}
