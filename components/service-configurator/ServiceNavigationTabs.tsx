'use client'

import { Link } from "@/i18n/navigation";
import { useTranslations } from 'next-intl'
import { servicePath } from '@/lib/seo/short-paths'
import type { OfferWithTemplate } from '@/lib/catalog/catalog-utils'

interface ServiceNavigationTabsProps {
  gameSlug: string
  activeServiceSlug: string
  offers: OfferWithTemplate[]
}

export function ServiceNavigationTabs({ gameSlug, activeServiceSlug, offers }: ServiceNavigationTabsProps) {
  const t = useTranslations('Service')
  if (offers.length === 0) return null

  return (
    <nav aria-label={t('tabs')} className="sd-tabs">
      <ul>
        {offers.map((entry) => {
          const slug = entry.offer.serviceSlug
          const isActive = slug === activeServiceSlug
          const href = servicePath(gameSlug, slug)
          const title = entry.offer.title ?? entry.template.title
          return (
            <li key={slug}>
              <Link href={href} aria-current={isActive ? 'page' : undefined}>
                {title}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
