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
      <div className="sd-prose content-start">
        {locale === 'en' ? <p>{GAMES_PAGE_INTRO_EN}</p> : null}
        <p>{t('intro1')}</p>
        <p>{t('intro2')}</p>
      </div>
      <div className="space-y-10">
        {games.map((game) => (
          <article key={game.slug} aria-labelledby={`seo-${game.slug}`}>
            <h3 id={`seo-${game.slug}`} className="sd-label">
              <Link href={gamePath(game.slug)} className="hover:underline">
                {t('gameHeading', { game: game.name })}
              </Link>
            </h3>
            <p className="gs-text mt-3">{t(GAME_TEXT_KEY[game.slug])}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {getOffersWithTemplate(game.slug).map(({ offer, template }) => (
                <li key={offer.serviceSlug}>
                  <Link
                    href={servicePath(game.slug, offer.serviceSlug)}
                    className="gs-pill inline-flex rounded-full hover:text-violet-200"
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
