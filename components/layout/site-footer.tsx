import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { CookieSettingsButton } from '@/components/layout/CookieNotice'
import { games } from '@/lib/games'
import { getGameServiceOffers } from '@/lib/catalog/game-services'
import { gamePath, servicePath } from '@/lib/seo/short-paths'
import { useCatalogText } from '@/lib/i18n/catalog'

/** Names without the game, as each list already sits under its game. */
const SHORT_TITLES: Record<string, string> = {
  'league-of-legends:arena-boost': 'Arena Boost',
  'league-of-legends:normal-matches': 'Normal Matches',
  'league-of-legends:champion-mastery': 'Champion Mastery',
  'league-of-legends:level-boost': 'Level Boost',
  'league-of-legends:coaching': 'Coaching',
  'valorant:coaching': 'Coaching',
  'teamfight-tactics:coaching': 'Coaching',
}

const LINK = 'rounded-sm transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-400'

export function SiteFooter() {
  const t = useTranslations('Footer')
  const ct = useCatalogText()
  return (
    <footer id="footer" className="border-t border-white/[0.08] pb-10 pt-14">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_2.6fr] lg:gap-16">
          <div>
            <Link href="/" className={`text-lg font-semibold text-white ${LINK}`}>Legends<span className="text-violet-400">Boost</span></Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-zinc-400">{t('tagline')}</p>
          </div>
          {/* Phones: League of Legends (the longest list) full width in two columns, the other games side by side. */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 sm:gap-x-8">
            {games.map((game, i) => (
              <nav key={game.slug} aria-labelledby={`footer-${game.slug}`} className={i === 0 ? 'col-span-2 sm:col-span-1' : undefined}>
                <Link id={`footer-${game.slug}`} href={gamePath(game.slug)} prefetch={false} className={`text-sm font-semibold text-white hover:text-violet-300 ${LINK}`}>{game.name}</Link>
                <ul className={`mt-4 grid gap-x-6 gap-y-3 text-sm text-zinc-400 ${i === 0 ? 'grid-cols-2 sm:grid-cols-1' : ''}`}>
                  {getGameServiceOffers(game.slug).filter((s) => s.visibility !== 'hidden').map((s) => (
                    <li key={s.serviceSlug}>
                      <Link href={servicePath(s.gameSlug, s.serviceSlug)} prefetch={false} className={LINK}>{ct(SHORT_TITLES[`${s.gameSlug}:${s.serviceSlug}`] ?? s.title)}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-5 border-t border-white/[0.08] pt-6 text-sm text-zinc-400 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Link href="/games" prefetch={false} className={LINK}>{t('games')}</Link>
            <Link href="/#how-it-works" prefetch={false} className={LINK}>{t('howItWorks')}</Link>
            <Link href="/#faq" prefetch={false} className={LINK}>{t('faq')}</Link>
            <Link href="/about" prefetch={false} className={LINK}>{t('about')}</Link>
            <Link href="/become-a-booster" prefetch={false} className={LINK}>{t('becomeBooster')}</Link>
            <Link href="/become-an-affiliate" prefetch={false} className={LINK}>{t('becomeAffiliate')}</Link>
            <Link href="/blog" prefetch={false} className={LINK}>{t('blog')}</Link>
            <CookieSettingsButton className={`text-start ${LINK}`} />
            <span className="text-zinc-500">{t('support')}</span>
          </div>
          <p className="shrink-0 text-xs text-zinc-500">© 2026 LegendsBoost</p>
        </div>
        <p className="mt-6 text-xs leading-5 text-zinc-500">{t('riot')}</p>
      </div>
    </footer>
  )
}
