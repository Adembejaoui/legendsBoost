'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

export interface LadderTier {
  id: string
  name: string
  icon: string
  divisions: number
}

interface RankLadderProps {
  tiers: LadderTier[]
  accent: string
  /** Rank Boost page of this game; null when the game has no Rank Boost. */
  rankBoostHref: string | null
}

/**
 * The game's ranked ladder drawn as a staircase: each tier is a step higher
 * than the last. Picking the tier you are in shows the next one and a link to
 * start a Rank Boost from there.
 */
export function RankLadder({ tiers, accent, rankBoostHref }: RankLadderProps) {
  const t = useTranslations('GamePage')
  const [selected, setSelected] = useState(Math.min(3, tiers.length - 1))
  const current = tiers[selected]
  const next = tiers[selected + 1]

  return (
    <div>
      <div className="-mx-5 overflow-x-auto px-5 pb-2 sm:mx-0 sm:px-0">
        <div
          role="radiogroup"
          aria-label={t('ladderTitle')}
          className="grid min-w-[40rem] items-end gap-2 sm:gap-3"
          style={{ gridTemplateColumns: `repeat(${tiers.length}, minmax(0, 1fr))` }}
        >
          {tiers.map((tier, i) => {
            const active = i === selected
            const passed = i < selected
            return (
              <button
                key={tier.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setSelected(i)}
                className="group flex flex-col items-center gap-2 focus-visible:outline-none"
              >
                <span
                  className="relative size-14 transition-transform duration-300 group-hover:-translate-y-1 sm:size-16"
                  style={active ? { filter: `drop-shadow(0 0 18px ${accent})` } : undefined}
                >
                  <Image src={tier.icon} alt="" fill sizes="4rem" className={active || passed ? 'object-contain' : 'object-contain opacity-60 grayscale-[40%]'} />
                </span>
                <span
                  className="flex w-full items-start justify-center rounded-t-xl border border-b-0 pt-2 text-[11px] font-medium transition-colors group-focus-visible:ring-2 group-focus-visible:ring-white/60 sm:text-xs"
                  style={{
                    height: `${2.5 + i * 1.1}rem`,
                    borderColor: active ? accent : 'rgba(255,255,255,0.08)',
                    background: active ? `${accent}26` : passed ? `${accent}12` : 'rgba(255,255,255,0.03)',
                    color: active ? '#fff' : 'rgb(161 161 170)',
                  }}
                >
                  {tier.name}
                </span>
              </button>
            )
          })}
        </div>
        <div className="min-w-[40rem] border-t border-white/10" />
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6">
        <div aria-live="polite">
          <p className="text-lg font-semibold text-white">{t('ladderYouAre', { tier: current.name })}</p>
          <p className="mt-1 text-sm leading-6 text-zinc-400">
            {next ? t('ladderNext', { tier: next.name }) : t('ladderTop', { tier: current.name })}
            {current.divisions > 0 && <> {t('ladderDivisions', { count: current.divisions })}</>}
          </p>
        </div>
        {rankBoostHref && next && (
          <Link
            href={rankBoostHref}
            className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90"
            style={{ background: accent }}
          >
            {t('ladderCta', { tier: current.name })}
          </Link>
        )}
      </div>
    </div>
  )
}
