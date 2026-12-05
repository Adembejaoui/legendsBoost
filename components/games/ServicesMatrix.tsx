import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getGames } from '@/lib/catalog/games'
import { getOffersWithTemplate } from '@/lib/catalog/catalog-utils'
import { getStorefrontServices } from '@/lib/catalog/storefront'
import { AVAILABILITY_LABEL, type StorefrontService } from '@/lib/catalog/storefront-types'
import { DUO_SERVICES } from '@/lib/catalog/duo'
import { getRequestCurrency } from '@/lib/currency/server'
import { catalogText } from '@/lib/i18n/catalog'
import { formatMoney } from '@/lib/money'
import { servicePath } from '@/lib/seo/short-paths'

/**
 * Every service of every game in one table: rows are services, columns are
 * games. Each cell links to the service with its live starting price, and
 * marks the services that can also be played as Duo.
 */
export async function ServicesMatrix() {
  const t = await getTranslations('GamesPage')
  const tGame = await getTranslations('Game')
  const locale = await getLocale()
  const ct = catalogText(locale)
  const currency = await getRequestCurrency()
  const games = getGames()

  const columns = await Promise.all(
    games.map(async (game) => ({
      game,
      offers: getOffersWithTemplate(game.slug),
      prices: new Map<string, StorefrontService>(
        (await getStorefrontServices(game.slug, currency)).map((s) => [s.serviceSlug, s])
      ),
    }))
  )

  // Services in the order they first appear, named by their shared template (offer titles can be game-specific).
  const rows: { slug: string; title: string }[] = []
  for (const col of columns) {
    for (const { offer, template } of col.offers) {
      if (!rows.some((r) => r.slug === offer.serviceSlug)) {
        rows.push({ slug: offer.serviceSlug, title: ct(template.title) })
      }
    }
  }

  return (
    <div>
      {/* relative: keeps the sr-only texts inside the scroll box (they overflowed the page in RTL). */}
      <div className="relative -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[40rem] border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{t('matrixTitle')}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-1/4 border-b border-white/10 pb-3 text-start text-xs font-medium text-zinc-500">
                {t('matrixService')}
              </th>
              {columns.map(({ game }) => (
                <th key={game.slug} scope="col" className="border-b border-white/10 px-3 pb-3 text-start">
                  <Link href={`/games/${game.slug}`} className="inline-flex items-center gap-2 font-semibold text-white hover:underline">
                    <span aria-hidden className="size-2.5 rounded-full" style={{ background: game.accent }} />
                    {game.name}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} className="group">
                <th scope="row" className="border-b border-white/[0.06] py-3.5 pe-3 text-start font-medium text-zinc-200">
                  {row.title}
                </th>
                {columns.map(({ game, offers, prices }) => {
                  const offered = offers.some((o) => o.offer.serviceSlug === row.slug)
                  const s = prices.get(row.slug)
                  const availability = s?.availability ?? 'unknown'
                  const selectable = availability === 'available' || availability === 'unknown'
                  const duo = (DUO_SERVICES[game.slug] ?? []).includes(row.slug)
                  return (
                    <td key={game.slug} className="border-b border-white/[0.06] px-3 py-3.5 align-middle">
                      {!offered ? (
                        <span className="text-zinc-600">
                          <span aria-hidden>—</span>
                          <span className="sr-only">{t('notOffered')}</span>
                        </span>
                      ) : (
                        <span className="flex flex-wrap items-center gap-2">
                          {selectable ? (
                            <Link
                              href={servicePath(game.slug, row.slug)}
                              className="rounded-md text-zinc-300 underline-offset-4 hover:text-white hover:underline"
                            >
                              {s?.startingPrice ? (
                                <>
                                  <span className="text-xs text-zinc-500">{tGame('from')} </span>
                                  <span className="font-semibold text-white">{formatMoney(s.startingPrice.amount, s.startingPrice.currency)}</span>
                                </>
                              ) : (
                                t('view')
                              )}
                            </Link>
                          ) : (
                            <span className="text-xs text-zinc-500">{ct(AVAILABILITY_LABEL[availability])}</span>
                          )}
                          {duo && (
                            <span
                              className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                              style={{ background: `${game.accent}24`, color: game.accent }}
                            >
                              {t('duoBadge')}
                            </span>
                          )}
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs leading-5 text-zinc-500">{t('duoLegend')}</p>
    </div>
  )
}
