import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getGames } from '@/lib/catalog/games'
import { getOffersWithTemplate } from '@/lib/catalog/catalog-utils'
import { catalogText } from '@/lib/i18n/catalog'
import { gamePath, servicePath } from '@/lib/seo/short-paths'
import { GAMES_PAGE_INTRO_EN } from '@/lib/seo/english-copy'

const GAME_TEXT_KEY: Record<string, 'lolText' | 'valorantText' | 'tftText'> = {
  'league-of-legends': 'lolText',
  valorant: 'valorantText',
  'teamfight-tactics': 'tftText',
}

/**
 * Written content for search engines and readers on /games: what we offer
 * per game, with plain links to every service. Deliberately shows no prices.
 */
export async function GamesSeoContent() {
  const t = await getTranslations('GamesPage')
  const locale = await getLocale()
  const ct = catalogText(locale)
  const games = getGames().filter((g) => GAME_TEXT_KEY[g.slug])

  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div className="space-y-4 text-base leading-7 text-zinc-400">
        {locale === 'en' ? <p>{GAMES_PAGE_INTRO_EN}</p> : null}
        <p>{t('intro1')}</p>
        <p>{t('intro2')}</p>
      </div>
      <div className="space-y-10">
        {games.map((game) => (
          <article key={game.slug} aria-labelledby={`seo-${game.slug}`}>
            <h3 id={`seo-${game.slug}`} className="flex items-center gap-3 text-xl font-semibold text-white">
              <span aria-hidden className="size-2.5 rounded-full" style={{ background: game.accent }} />
              <Link href={gamePath(game.slug)} className="hover:underline">
                {t('gameHeading', { game: game.name })}
              </Link>
            </h3>
            <p className="mt-3 text-sm leading-6 text-zinc-400">{t(GAME_TEXT_KEY[game.slug])}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {getOffersWithTemplate(game.slug).map(({ offer, template }) => (
                <li key={offer.serviceSlug}>
                  <Link
                    href={servicePath(game.slug, offer.serviceSlug)}
                    className="inline-flex rounded-full border border-white/15 px-3 py-1.5 text-xs text-zinc-200 transition-colors hover:border-white/40 hover:text-white"
                  >
                    {ct(template.title)}
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}
