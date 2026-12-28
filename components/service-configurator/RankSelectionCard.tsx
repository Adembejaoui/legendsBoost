'use client'

import type { RankDivision, RankSelection, RankSystem } from '@/types/catalog'
import { ImageFallback } from '@/components/ui/image-fallback'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useCatalogText } from '@/lib/i18n/catalog'

interface RankPickerProps {
  rankSystem: RankSystem
  value: RankSelection | null
  onChange: (selection: RankSelection | null) => void
  label?: string
  description?: string
  disabled?: boolean
  /** Shown inside the same box under the divisions (e.g. LP, Server, Queue Type). */
  children?: React.ReactNode
}

export function RankPicker({
  rankSystem,
  value,
  onChange,
  label,
  description,
  disabled = false,
  children,
}: RankPickerProps) {
  const tr = useTranslations('Service')
  const ct = useCatalogText()
  const selectedTierId = value?.tierId ?? null
  const selectedDivisionId = value?.divisionId ?? null

  const tier = selectedTierId ? rankSystem.tiers.find((t) => t.id === selectedTierId) : undefined
  const divisions = tier?.divisions
  const hasDivisions = divisions && divisions.length > 0

  const selectTier = (tierId: string) => {
    const t = rankSystem.tiers.find((x) => x.id === tierId)
    if (!t) return
    if (!t.divisions || t.divisions.length === 0) {
      onChange({ tierId, divisionId: null })
      return
    }
    onChange({
      tierId,
      divisionId:
        selectedDivisionId && t.divisions.some((d) => d.id === selectedDivisionId) ? selectedDivisionId : null,
    })
  }

  const selectDivision = (divisionId: string | null) => {
    if (!selectedTierId) return
    onChange({ tierId: selectedTierId, divisionId })
  }

  return (
    <div className="sd-card">
      <h3>{label ?? tr('rank')}</h3>
      {description ? <p className="sd-hint">{description}</p> : null}

      <div className="sd-tiers">
        {rankSystem.tiers.map((t) => {
          const selected = t.id === selectedTierId
          return (
            <button
              key={t.id}
              type="button"
              disabled={disabled}
              onClick={() => selectTier(t.id)}
              aria-pressed={selected}
              aria-label={ct(t.name)}
              title={ct(t.name)}
            >
              {t.iconSrc ? (
                <Image src={t.iconSrc} alt={ct(t.name)} width={56} height={56} />
              ) : (
                <ImageFallback
                  src={t.iconSrc}
                  alt={ct(t.name)}
                  className="size-14 object-contain"
                  fallback={<span className="text-xs font-semibold text-white">{ct(t.name).charAt(0)}</span>}
                />
              )}
            </button>
          )
        })}
      </div>

      {hasDivisions && tier ? (
        <div className="mt-4">
          <p className="sd-small">{tr('division')}</p>
          <div className="sd-divs">
            {(tier.divisions ?? []).map((d) => {
              const selected = d.id === selectedDivisionId
              return (
                <button
                  key={d.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => selectDivision(d.id)}
                  aria-pressed={selected}
                >
                  {d.label}
                </button>
              )
            })}
            <button
              type="button"
              disabled={disabled}
              onClick={() => selectDivision(null)}
            >
              {tr('clear')}
            </button>
          </div>
        </div>
      ) : null}
      {children}
    </div>
  )
}
