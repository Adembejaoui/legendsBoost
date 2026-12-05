import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import type { GameDefinition } from '@/types/catalog'

interface GameHeroProps {
  game: GameDefinition
  title: string
  description: string
  /** Lowest live starting price, already formatted; null when no service is priced. */
  fromPrice: string | null
  serviceCount: number
}

/** Top of the game page: heading, three facts and the game's artwork. */
export async function GameHero({ game, title, description, fromPrice, serviceCount }: GameHeroProps) {
  const t = await getTranslations('GamePage')
  const facts = [
    fromPrice ? { value: fromPrice, label: t('factFrom') } : null,
    { value: String(serviceCount), label: t('factServices', { game: game.name }) },
    { value: t('factStartValue'), label: t('factStart') },
  ].filter((f): f is { value: string; label: string } => !!f)

  return (
    <section className="relative isolate overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-x-0 -top-40 -z-10 h-[36rem] opacity-60 blur-3xl"
        style={{ background: `radial-gradient(50% 50% at 70% 40%, ${game.accent}33, transparent 70%)` }}
      />
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-6 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-16 lg:px-10 lg:pt-12">
        <div className="min-w-0">
          <p className="mb-3 text-sm font-medium" style={{ color: game.accent }}>
            {game.name}
          </p>
          <h1 className="max-w-[16ch] text-4xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-[52ch] text-base leading-7 text-zinc-400">{description}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#services"
              className="inline-flex items-center rounded-full px-5 py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90"
              style={{ background: game.accent }}
            >
              {t('heroCta')}
            </a>
            <a
              href="#journey"
              className="inline-flex items-center rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30"
            >
              {t('heroCta2')}
            </a>
          </div>

          <dl className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-white/10 border-y border-white/10 rtl:divide-x-reverse">
            {facts.map((f) => (
              <div key={f.label} className="px-4 py-4 first:ps-0">
                <dd className="text-xl font-semibold tabular-nums text-white sm:text-2xl">{f.value}</dd>
                <dt className="mt-1 text-xs leading-5 text-zinc-500">{f.label}</dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative mx-auto hidden w-full max-w-sm lg:block">
          <div
            aria-hidden
            className="absolute -inset-3 rounded-[2rem] opacity-70 blur-2xl"
            style={{ background: `linear-gradient(160deg, ${game.accent}66, transparent 60%)` }}
          />
          <div className="relative aspect-[928/1152] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#111319]">
            <Image src={game.image} alt="" fill priority sizes="24rem" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] via-transparent to-transparent" />
            <p className="absolute bottom-5 start-5 end-5 text-lg font-semibold text-white">{game.name}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
