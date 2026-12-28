'use client'

import type { Champion, GameServiceOffer, RankSystem } from '@/types/catalog'
import { useEffect, useRef, useState } from 'react'
import { patchCheckout, readCheckout } from '@/lib/checkout/session-state'
import { CHECKOUT_HASH, closeCheckout } from '@/lib/checkout/checkout-step'
import { randomRankPair } from '@/lib/catalog/rank-systems'
import { ServiceConfiguratorLayout } from '@/components/service-configurator/ServiceConfiguratorLayout'
import { ServicePageHeader } from '@/components/service-configurator/ServicePageHeader'
import { ServiceNavigationTabs } from '@/components/service-configurator/ServiceNavigationTabs'
import { RankPicker } from '@/components/service-configurator/RankSelectionCard'
import { InlineSelectField, SelectField, ToggleSelectField } from '@/components/service-configurator/SelectField'
import { NumberField } from '@/components/service-configurator/NumberField'
import { CheckoutPanel } from '@/components/checkout/CheckoutPanel'
import { ServiceFaq } from '@/components/service-configurator/ServiceFaq'
import { ServiceAbout } from '@/components/service-configurator/ServiceAbout'
import { ServiceReviews } from '@/components/service-configurator/ServiceReviews'
import { ServiceGuide } from '@/components/service-configurator/ServiceGuide'
import type { ServiceSeo } from '@/lib/content/seoContent'
import type { SharedCopy } from '@/lib/seo/english-copy'
import type { ServiceReviews as ServiceReviewsData } from '@/lib/reviews/service'
import { ChampionPicker } from '@/components/configurator/ChampionPicker'
import { MultiSelectField } from '@/components/configurator/SelectField'
import { CheckboxField } from '@/components/configurator/CheckboxField'
import { getRankSystem } from '@/lib/catalog/catalog-utils'
import { getOffersWithTemplate } from '@/lib/catalog/catalog-utils'
import { isTargetAboveCurrent } from '@/lib/catalog/catalog-utils'
import { useTranslations } from 'next-intl'
import { useCatalogText } from '@/lib/i18n/catalog'

/** Fields shown side by side in the current-rank box. */
const INLINE_FIELD_KEYS = new Set(['currentLp', 'lpGain', 'server', 'queueType', 'gameMode'])

interface ServiceConfiguratorNewProps {
  game: any
  offer: GameServiceOffer
  template: any
  rankSystems: RankSystem[]
  champions: Champion[]
  /** Customer reviews shown under the form (2026-12-02); null = none yet. */
  reviews?: ServiceReviewsData | null
  /** Written guide under the form (lib/content/seoContent.ts), already translated. */
  guide?: ServiceSeo | null
  /** English SEO texts of this page (lib/seo/english-copy.ts); null fields keep the defaults. */
  pageText?: ServicePageText
  /** Questions of this page, already translated. */
  faqs?: { question: string; answer: string }[]
}

export interface ServicePageText {
  h1: string | null
  lead: string | null
  whyExtra: string | null
  shared: SharedCopy | null
  /** The page's own "How it works" steps. */
  steps: string[] | null
}

export function ServiceConfiguratorNew({ game, offer, template, rankSystems, champions, reviews = null, guide = null, pageText, faqs = [] }: ServiceConfiguratorNewProps) {
  const t = useTranslations('Service')
  const ct = useCatalogText()
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const next: Record<string, unknown> = {}
    for (const field of offer.fields) {
      if ((field as any).defaultValue !== undefined) next[field.key] = (field as any).defaultValue
    }
    return next
  })

  // Keep the configuration when the customer goes back (step indicator,
  // browser back, Stripe's back link, sign-in round trip). Restored after
  // hydration because the server cannot read sessionStorage; only keys that
  // are fields of this service are accepted (the server re-validates anyway).
  // Once per service: a second run would read back the not yet restored values.
  const restored = useRef('')
  const serviceKey = `${game.slug}:${offer.serviceSlug}`
  useEffect(() => {
    if (restored.current === serviceKey) return
    const saved = readCheckout(game.slug, offer.serviceSlug).values
    const keys = new Set(offer.fields.map((f) => f.key))
    const clean = Object.fromEntries(Object.entries(saved && typeof saved === 'object' ? saved : {}).filter(([k]) => keys.has(k)))
    // First visit of a rank boost: start from a random current and target rank.
    // Never over the customer's own choice, and never straight into checkout.
    const target = offer.fields.find((f) => f.key === 'targetRank')
    if (target?.type === 'rank-picker' && keys.has('currentRank') && !('currentRank' in clean) && !('targetRank' in clean)) {
      const pair = randomRankPair(target.rankSystemId)
      if (pair) {
        clean.currentRank = pair.current
        clean.targetRank = pair.target
        if (window.location.hash === CHECKOUT_HASH) closeCheckout()
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from sessionStorage after hydration
    if (Object.keys(clean).length) setValues((v) => ({ ...v, ...clean }))
    restored.current = serviceKey
  }, [game.slug, offer.serviceSlug, offer.fields, serviceKey])
  useEffect(() => {
    if (restored.current === serviceKey) patchCheckout(game.slug, offer.serviceSlug, { values })
  }, [game.slug, offer.serviceSlug, serviceKey, values])

  const allOffers = getOffersWithTemplate(game.slug).map((e) => ({
    ...e,
    offer: { ...e.offer, title: e.offer.title && ct(e.offer.title) },
    template: { ...e.template, title: ct(e.template.title) },
  }))

  // Determine rank fields
  const rankFields = offer.fields.filter((f) => f.type === 'rank-picker')

  // Small dropdowns shown side by side inside the current-rank box, in the
  // catalog order (client PDFs 2026-11-19). Only when that box exists.
  const hasCurrentRank = rankFields.some((f) => f.key === 'currentRank')
  const hasChampionCard = offer.fields.some((f) => f.type === 'champion-picker')
  const inlineFields =
    hasCurrentRank || hasChampionCard ? offer.fields.filter((f) => f.type === 'select' && INLINE_FIELD_KEYS.has(f.key)) : []
  const inlineKeys = new Set(inlineFields.map((f) => f.key))
  const inlineRow =
    inlineFields.length > 0 ? (
      <div className="sd-inline">
        {inlineFields.map((field) => (
          <InlineSelectField
            key={field.key}
            label={(field as any).label}
            description={(field as any).description}
            options={(field as any).options || []}
            value={(values[field.key] as string) ?? null}
            onChange={(val) => setValues((v) => ({ ...v, [field.key]: val }))}
            required={(field as any).required}
          />
        ))}
      </div>
    ) : null

  // Build left content
  const leftContent: React.ReactNode[] = []

  // Add rank sections in order - try to pair current/target
  if (rankFields.length >= 2) {
    const currentField = rankFields.find((f) => f.key.toLowerCase().includes('current'))
    const targetField = rankFields.find((f) => f.key.toLowerCase().includes('target'))
    if (currentField && currentField.type === 'rank-picker') {
      const rs = getRankSystem((currentField as any).rankSystemId)
      if (rs) {
        leftContent.push(
          <RankPicker
            key={currentField.key}
            rankSystem={rs}
            value={(values[currentField.key] as any) ?? null}
            onChange={(sel) => setValues((v) => ({ ...v, [currentField.key]: sel }))}
            label={t('currentRank')}
            description={(currentField as any).description || t('selectCurrent')}
          >
            {currentField.key === 'currentRank' ? inlineRow : null}
          </RankPicker>,
        )
      }
    }
    if (targetField && targetField.type === 'rank-picker') {
      const rs = getRankSystem((targetField as any).rankSystemId)
      if (rs) {
        leftContent.push(
          <RankPicker
            key={targetField.key}
            rankSystem={rs}
            value={(values[targetField.key] as any) ?? null}
            onChange={(sel) => setValues((v) => ({ ...v, [targetField.key]: sel }))}
            label={t('desiredRank')}
            description={(targetField as any).description || t('selectTarget')}
          />,
        )
      }
    }
  } else {
    // Render each rank picker as a card
    for (const field of rankFields) {
      if (field.type === 'rank-picker') {
        const rs = getRankSystem((field as any).rankSystemId)
        if (rs) {
          leftContent.push(
            <RankPicker
              key={field.key}
              rankSystem={rs}
              value={(values[field.key] as any) ?? null}
              onChange={(sel) => setValues((v) => ({ ...v, [field.key]: sel }))}
              label={(field as any).label}
              description={(field as any).description}
            >
              {field.key === 'currentRank' ? inlineRow : null}
            </RankPicker>,
          )
        }
      }
    }
  }

  // Other fields
  const renderedGroups = new Set<string>()
  for (const field of offer.fields) {
    if (field.type === 'rank-picker') continue // handled above
    if (inlineKeys.has(field.key)) continue // in the current-rank box
    if (field.type === 'select') {
      const Select = field.display === 'toggle' ? ToggleSelectField : SelectField
      leftContent.push(
        <Select
          key={field.key}
          label={(field as any).label}
          description={(field as any).description}
          options={(field as any).options || []}
          value={(values[field.key] as string) ?? null}
          onChange={(val) => setValues((v) => ({ ...v, [field.key]: val }))}
          required={(field as any).required}
        />,
      )
    } else if (field.type === 'number') {
      const numberField = (bare: boolean, nf: typeof field) => (
        <NumberField
          key={nf.key}
          label={nf.label}
          description={nf.description}
          value={(values[nf.key] as number) ?? null}
          onChange={(val) => setValues((v) => ({ ...v, [nf.key]: val }))}
          min={nf.min}
          max={nf.max}
          step={nf.step}
          unit={nf.unit}
          required={nf.required}
          display={nf.display}
          optionLabel={nf.optionLabel}
          bare={bare}
        />
      )
      if (field.group) {
        // One box per group, rendered at its first field.
        if (renderedGroups.has(field.group)) continue
        renderedGroups.add(field.group)
        const members = offer.fields.filter((x): x is typeof field => x.type === 'number' && x.group === field.group)
        leftContent.push(
          <div key={`group-${field.group}`} className="sd-card">
            <h3>{field.group}</h3>
            <div className="sd-pair">{members.map((m) => numberField(true, m))}</div>
          </div>,
        )
      } else {
        leftContent.push(numberField(false, field))
      }
    } else if (field.type === 'champion-picker') {
      // Champion Mastery's required champion: without this picker the
      // field could never be filled and the service could never be ordered.
      leftContent.push(
        <ChampionPicker
          key={field.key}
          label={field.label}
          description={field.description}
          champions={champions}
          value={(values[field.key] as string) ?? null}
          onChange={(val) => setValues((v) => ({ ...v, [field.key]: val }))}
          required={field.required}
        >
          {inlineRow}
        </ChampionPicker>,
      )
    } else if (field.type === 'multi-select') {
      leftContent.push(
        <MultiSelectField
          key={field.key}
          label={field.label}
          description={field.description}
          options={field.options}
          value={(values[field.key] as string[]) ?? []}
          onChange={(val) => setValues((v) => ({ ...v, [field.key]: val }))}
          required={field.required}
        />,
      )
    } else if (field.type === 'checkbox') {
      leftContent.push(
        <CheckboxField
          key={field.key}
          label={field.label}
          description={field.description}
          value={(values[field.key] as boolean) ?? false}
          onChange={(val) => setValues((v) => ({ ...v, [field.key]: val }))}
          required={field.required}
        />,
      )
    }
  }

  // Validation for rank boost
  let rankError: string | null = null
  if (rankFields.length >= 2) {
    const currentField = rankFields.find((f) => f.key.toLowerCase().includes('current'))
    const targetField = rankFields.find((f) => f.key.toLowerCase().includes('target'))
    if (currentField && targetField && currentField.type === 'rank-picker' && targetField.type === 'rank-picker') {
      const current = values[currentField.key] as any
      const target = values[targetField.key] as any
      const rs = getRankSystem((currentField as any).rankSystemId)
      if (rs && current && target) {
        if (!isTargetAboveCurrent(rs.id, current, target)) {
          rankError = t('targetAbove')
        }
      }
    }
  }

  if (typeof values.currentLevel === 'number' && typeof values.targetLevel === 'number' && values.targetLevel <= values.currentLevel) {
    rankError = t('masteryAbove')
  }

  const canRequest = true // allow draft creation even if pending review

  return (
    <ServiceConfiguratorLayout
      header={<ServicePageHeader game={game} offer={offer} template={template} heading={pageText?.h1 ?? null} lead={pageText?.lead ?? null} />}
      tabs={<ServiceNavigationTabs gameSlug={game.slug} activeServiceSlug={offer.serviceSlug} offers={allOffers} />}
      left={
        <>
          {leftContent}
          {rankError ? <p className="sd-error">{rankError}</p> : null}
        </>
      }
      footer={
        <>
          <ServiceReviews data={reviews} />
          {guide ? <ServiceGuide service={offer.title ?? template.title} content={guide} step3={pageText?.shared?.guideStep3 ?? null} steps={pageText?.steps ?? null} /> : null}
          <div className="sd-two">
            <ServiceFaq title={offer.title ?? template.title} items={faqs} />
            <ServiceAbout game={game.name} about1={pageText?.shared?.about1 ?? null} whyExtra={pageText?.whyExtra ?? null} />
          </div>
        </>
      }
      order={
        <CheckoutPanel
          game={{ slug: game.slug, name: game.name, accent: game.accent }}
          offer={offer}
          values={values}
          rankSystems={rankSystems}
          onOrderCreated={() => {
            // Order creation is handled inside CheckoutPanel
          }}
        />
      }
    />
  )
}
