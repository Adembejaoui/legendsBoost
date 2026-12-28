import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import { CreditCard, Gift, Headset, KeyRound, MessageSquare, Pause, RotateCcw, Users } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { LadderTier } from './RankLadder'

/** Section wrapper shared by the game page's content blocks. */
export function GameSection({
  id,
  title,
  intro,
  children,
}: {
  id: string
  title: string
  intro?: string
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={id} className="gs border-t border-white/[0.06]">
      <div className="gs-in mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10">
        <div className="mb-10 max-w-2xl">
          <h2 id={id} className="scroll-mt-24 text-2xl font-semibold tracking-tight text-white sm:text-4xl">
            {title}
          </h2>
          {intro && <p className="gs-intro mt-3 text-base leading-7 text-zinc-400">{intro}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}

/** Solo, Duo and Coaching side by side, with the services each one covers on this game. */
export async function PlayStyles({
  accent,
  hasVpn,
  duoServices,
  coachingHref,
  texts = null,
}: {
  accent: string
  /** VPN and Appear Offline are free extras on League of Legends Solo orders. */
  hasVpn: boolean
  duoServices: { title: string; href: string }[]
  coachingHref: string | null
  /** English texts for this page (lib/seo/english-copy.ts); null = the translated defaults. */
  texts?: { soloText: string; coachText: string } | null
}) {
  const t = await getTranslations('GamePage')
  const cards = [
    {
      key: 'solo',
      icon: KeyRound,
      title: t('soloTitle'),
      best: t('soloBest'),
      text: texts?.soloText ?? t('soloText'),
      extra: hasVpn ? t('soloVpn') : null,
      links: [] as { title: string; href: string }[],
    },
    {
      key: 'duo',
      icon: Users,
      title: t('duoTitle'),
      best: t('duoBest'),
      text: t('duoText'),
      extra: duoServices.length ? t('duoServices') : null,
      links: duoServices,
    },
    {
      key: 'coaching',
      icon: Headset,
      title: t('coachTitle'),
      best: t('coachBest'),
      text: texts?.coachText ?? t('coachText'),
      extra: null,
      links: coachingHref ? [{ title: t('coachLink'), href: coachingHref }] : [],
    },
  ]
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {cards.map((c) => (
        <article key={c.key} className="gs-card flex flex-col rounded-2xl border border-white/10 bg-[#111319]/70 p-6">
          <span className="grid size-11 place-items-center rounded-xl" style={{ background: `${accent}1f`, color: accent }}>
            <c.icon className="size-5" aria-hidden />
          </span>
          <h3 className="mt-5 text-xl font-semibold text-white">{c.title}</h3>
          <p className="mt-1 text-sm font-medium" style={{ color: accent }}>
            {c.best}
          </p>
          <p className="gs-text mt-4 text-sm leading-6 text-zinc-400">{c.text}</p>
          {c.extra && <p className="gs-text mt-3 text-sm leading-6 text-zinc-300">{c.extra}</p>}
          {c.links.length > 0 && (
            <ul className="mt-auto flex flex-wrap gap-2 pt-5">
              {c.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="gs-pill inline-flex rounded-full border border-white/15 px-3 py-1.5 text-xs text-zinc-200 transition-colors hover:border-white/40 hover:text-white"
                  >
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
    </div>
  )
}

/** What happens after payment, in order. */
export async function OrderJourney({ accent }: { accent: string }) {
  const t = await getTranslations('GamePage')
  const steps = [1, 2, 3, 4, 5].map((n) => ({
    n,
    title: t(`step${n}Title` as 'step1Title'),
    text: t(`step${n}Text` as 'step1Text'),
  }))
  return (
    <ol className="relative grid gap-8 md:grid-cols-5 md:gap-5">
      <span aria-hidden className="absolute start-5 top-5 bottom-5 w-px bg-white/10 md:start-5 md:end-5 md:top-5 md:bottom-auto md:h-px md:w-auto" />
      {steps.map((s) => (
        <li key={s.n} className="relative flex gap-4 md:flex-col">
          <span
            className="gs-num relative z-10 grid size-10 shrink-0 place-items-center rounded-full border text-sm font-semibold"
            style={{ borderColor: accent, color: accent, background: '#0b0c10' }}
          >
            {s.n}
          </span>
          <div>
            <h3 className="text-base font-semibold text-white">{s.title}</h3>
            <p className="gs-text mt-2 text-sm leading-6 text-zinc-400">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** A drawn example of the order page (not real data): progress, booster, chat and controls. */
export async function OrderPreview({
  accent,
  gameName,
  serviceTitle,
  from,
  goal,
}: {
  accent: string
  gameName: string
  serviceTitle: string
  from: LadderTier
  goal: LadderTier
}) {
  const t = await getTranslations('GamePage')
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <ul className="space-y-5">
        {(['previewPoint1', 'previewPoint2', 'previewPoint3'] as const).map((k) => (
          <li key={k} className="gs-text flex gap-3 text-sm leading-6 text-zinc-300">
            <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full" style={{ background: accent }} />
            {t(k)}
          </li>
        ))}
      </ul>

      <figure className="relative" aria-label={t('previewAria')}>
        <div aria-hidden className="absolute -inset-4 rounded-[2rem] opacity-40 blur-2xl" style={{ background: `${accent}33` }} />
        <div className="gs-card relative rounded-2xl border border-white/10 bg-[#0f1016] p-5 shadow-2xl shadow-black/50 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{serviceTitle}</p>
              <p className="text-xs text-zinc-500">{gameName}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-zinc-400">{t('previewBadge')}</span>
              <span className="rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: `${accent}26`, color: accent }}>
                {t('previewStatus')}
              </span>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex flex-col items-center gap-1">
              <span className="relative size-12">
                <Image src={from.icon} alt="" fill sizes="3rem" className="object-contain" />
              </span>
              <span className="text-[11px] text-zinc-400">{from.name}</span>
            </div>
            <div className="flex-1">
              <div className="h-2 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[62%] rounded-full" style={{ background: accent }} />
              </div>
              <div className="mt-2 flex justify-between text-[11px] text-zinc-500">
                <span>{t('previewStarted')}</span>
                <span>62%</span>
                <span>{t('previewGoal')}</span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-1">
              <span className="relative size-12">
                <Image src={goal.icon} alt="" fill sizes="3rem" className="object-contain" />
              </span>
              <span className="text-[11px] text-zinc-400">{goal.name}</span>
            </div>
          </div>

          <div className="mt-6 space-y-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
            <div className="flex items-center gap-2 text-[11px] text-zinc-500">
              <span className="size-2 rounded-full bg-emerald-400" aria-hidden />
              {t('previewBooster')}
            </div>
            <p className="max-w-[85%] rounded-2xl rounded-es-sm bg-white/[0.07] px-3 py-2 text-xs leading-5 text-zinc-200">{t('previewMsg1')}</p>
            <p className="ms-auto max-w-[85%] rounded-2xl rounded-ee-sm px-3 py-2 text-xs leading-5 text-black" style={{ background: accent }}>
              {t('previewMsg2')}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <span className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-xs text-zinc-300">
              <Pause className="size-3.5" aria-hidden />
              {t('previewPause')}
            </span>
            <span className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-xs text-zinc-300">
              <MessageSquare className="size-3.5" aria-hidden />
              {t('previewChat')}
            </span>
          </div>
        </div>
      </figure>
    </div>
  )
}

/** Payment, discounts, pausing and refunds in one row. */
export async function TrustStrip({ accent }: { accent: string }) {
  const t = await getTranslations('GamePage')
  const items = [
    { icon: CreditCard, title: t('trustPayTitle'), text: t('trustPayText') },
    { icon: Gift, title: t('trustCashTitle'), text: t('trustCashText') },
    { icon: Pause, title: t('trustPauseTitle'), text: t('trustPauseText') },
    { icon: RotateCcw, title: t('trustRefundTitle'), text: t('trustRefundText') },
  ]
  return (
    <section className="gs border-t border-white/[0.06] bg-white/[0.015]">
      <ul className="gs-in mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">
        {items.map((i) => (
          <li key={i.title} className="flex gap-4">
            <i.icon className="mt-0.5 size-5 shrink-0" style={{ color: accent }} aria-hidden />
            <div>
              <p className="text-sm font-semibold text-white">{i.title}</p>
              <p className="gs-text mt-1 text-sm leading-6 text-zinc-400">{i.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
