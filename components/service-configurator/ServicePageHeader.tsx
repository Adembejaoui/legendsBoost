'use client'

import type { GameDefinition } from '@/types/catalog'
import type { GameServiceOffer } from '@/types/catalog'
import type { ServiceTemplate } from '@/types/catalog'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { getServiceTemplate } from '@/lib/catalog/service-templates'
import { gamePath } from '@/lib/seo/short-paths'
import { Trophy, Target, FileText, Star, Gamepad2, GraduationCap, Medal, ShieldCheck, TrendingUp, User } from 'lucide-react'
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

const iconMap: Record<string, any> = {
  'rank-boost': Trophy,
  'win-boost': Target,
  'placement-boost': FileText,
  'arena-boost': Star,
  'normal-matches': Gamepad2,
  'champion-mastery': Medal,
  'level-boost': TrendingUp,
  coaching: GraduationCap,
  'unrated-matches': ShieldCheck,
  'double-up-boost': User,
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
  const Icon = iconMap[offer.serviceSlug] ?? Trophy

  return (
    <div className="space-y-2">
      <Breadcrumb
        items={[
          { label: t('games'), href: '/games' },
          { label: game.name, href: gamePath(game.slug) },
          { label: title },
        ]}
      />
      <div className="flex items-center gap-3">
        <div
          className="grid size-10 shrink-0 place-items-center rounded-full border border-white/10"
          style={{ backgroundColor: `${game.accent}22`, color: game.accent }}
          aria-hidden
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {heading}
          </h1>
          <p className="max-w-2xl text-xs text-zinc-400 sm:text-sm">
            {lead ?? offer.description ?? template.description}
          </p>
        </div>
      </div>
    </div>
  )
}
