import type { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import { Search, X } from 'lucide-react'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { LeadStory, PostCard } from '@/components/blog/PostCard'
import { Link } from '@/i18n/navigation'
import { getGames } from '@/lib/catalog/games'
import { listPublishedPosts } from '@/lib/blog/service'
import { pageMetadata } from '@/lib/seo/metadata'
import { JsonLd } from '@/components/seo/JsonLd'
import { blogLd } from '@/lib/seo/structured-data'
import { display } from '@/lib/fonts'
import { cn } from '@/lib/utils'

type SearchParams = Promise<{ game?: string; tag?: string; q?: string; page?: string }>

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const [t, locale, sp] = await Promise.all([getTranslations('Blog'), getLocale(), searchParams])
  const game = getGames().some((g) => g.slug === sp.game) ? sp.game : undefined
  const page = Number(sp.page) > 1 ? Math.floor(Number(sp.page)) : undefined
  const qs = new URLSearchParams()
  if (game) qs.set('game', game)
  if (page) qs.set('page', String(page))
  const path = qs.size ? `/blog?${qs}` : '/blog'
  return {
    ...pageMetadata({ title: t('metaTitle'), description: t('metaDescription'), path, locale }),
    // Search results, tag lists and game filters repeat the blog's own title and articles: followed, not indexed.
    ...(sp.q || sp.tag || game ? { robots: { index: false, follow: true } } : {}),
  }
}

/**
 * Blog (redesign 2026-12-03): the newest guide large at the top, then an
 * index of articles. Each game's colour marks its articles; game tiles with
 * the game art filter the list. 12 per page.
 */
export default async function BlogPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams
  const [t, locale] = await Promise.all([getTranslations('Blog'), getLocale()])
  const games = getGames()
  const game = games.some((g) => g.slug === sp.game) ? sp.game : undefined
  const tag = typeof sp.tag === 'string' && sp.tag.length <= 30 ? sp.tag.toLowerCase() : undefined
  const q = typeof sp.q === 'string' ? sp.q.slice(0, 80) : undefined
  const page = Number(sp.page) > 0 ? Math.floor(Number(sp.page)) : 1
  const result = await listPublishedPosts(locale, { gameSlug: game, tag, q, page }).catch(() => ({ posts: [], total: 0, page: 1, pages: 1 }))
  const filtered = Boolean(game || tag || q)
  // The newest guide leads the first unfiltered page.
  const lead = !filtered && result.page === 1 ? result.posts[0] : undefined
  const rest = lead ? result.posts.slice(1) : result.posts

  const href = (p: Record<string, string | number | undefined>) => {
    const qs = new URLSearchParams()
    for (const [k, v] of Object.entries({ game, tag, q, ...p })) if (v !== undefined && v !== '' && !(k === 'page' && String(v) === '1')) qs.set(k, String(v))
    const s = qs.toString()
    return s ? `/blog?${s}` : '/blog'
  }

  const tile = (active: boolean) =>
    cn(
      'group relative isolate flex h-14 min-w-[7.5rem] flex-1 items-end overflow-hidden rounded-lg border px-3 pb-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 sm:flex-none sm:min-w-[9.5rem]',
      active ? 'border-white/40 text-white' : 'border-white/[0.08] text-zinc-300 hover:border-white/25 hover:text-white',
    )

  return (
    <>
      {!filtered && result.page === 1 ? (
        <JsonLd data={[blogLd({ name: t('metaTitle'), description: t('metaDescription'), locale, posts: result.posts.map((p) => ({ title: p.title, slug: p.slug, publishedAt: p.publishedAt })) })]} />
      ) : null}
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-8 sm:pt-32">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h1 className={cn(display.className, 'text-5xl font-semibold leading-[0.9] tracking-tight text-white sm:text-7xl')}>{t('title')}</h1>
            <p className="mt-4 text-base leading-7 text-zinc-400">{t('text')}</p>
          </div>
          <form action={locale === 'en' ? '/blog' : `/${locale}/blog`} method="get" className="flex w-full gap-2 lg:w-80" role="search">
            {game ? <input type="hidden" name="game" value={game} /> : null}
            <label className="relative flex-1">
              <span className="sr-only">{t('search')}</span>
              <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-zinc-500" aria-hidden />
              <input
                name="q"
                type="search"
                defaultValue={q}
                maxLength={80}
                placeholder={t('search')}
                className="h-11 w-full rounded-lg border border-white/10 bg-[#11131a] ps-9 pe-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-white/40"
              />
            </label>
            <button type="submit" className="h-11 rounded-lg bg-white px-4 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              {t('searchButton')}
            </button>
          </form>
        </header>

        <nav className="mt-10 flex flex-wrap gap-2" aria-label={t('filterByGame')}>
          <Link href={href({ game: undefined, page: 1 })} aria-current={!game ? 'page' : undefined} className={cn(tile(!game), 'bg-[#11131a]')}>
            {t('all')}
          </Link>
          {games.map((g) => {
            const active = game === g.slug
            return (
              <Link
                key={g.slug}
                href={href({ game: g.slug, page: 1 })}
                aria-current={active ? 'page' : undefined}
                className={tile(active)}
                style={active ? { boxShadow: `inset 0 -3px 0 ${g.accent}` } : undefined}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- static game art */}
                <img src={g.image} alt="" className={cn('absolute inset-0 -z-10 h-full w-full object-cover transition-opacity', active ? 'opacity-80' : 'opacity-45 group-hover:opacity-60')} />
                <span className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b0c10]/95 via-[#0b0c10]/40 to-transparent" aria-hidden />
                {g.name}
              </Link>
            )
          })}
        </nav>

        {tag || q ? (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-zinc-400">
            <span>{q ? t('resultsFor', { q }) : t('tag', { tag: tag ?? '' })}</span>
            <Link href={href({ tag: undefined, q: undefined, page: 1 })} className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-xs text-zinc-300 hover:text-white">
              <X className="size-3.5" aria-hidden />
              {t('clearFilters')}
            </Link>
          </div>
        ) : null}

        {result.posts.length === 0 ? (
          <div className="mt-14 rounded-2xl border border-white/[0.08] bg-[#11131a] px-6 py-14 text-center">
            <p className="text-lg font-semibold text-white">{filtered ? t('noResults') : t('empty')}</p>
            {filtered ? (
              <Link href="/blog" className="mt-4 inline-block text-sm font-semibold text-white underline underline-offset-4">
                {t('seeAll')}
              </Link>
            ) : null}
          </div>
        ) : (
          <>
            {lead ? (
              <div className="mt-10">
                <LeadStory post={lead} />
              </div>
            ) : null}
            {rest.length ? (
              <section className="mt-12" aria-labelledby="blog-index">
                <h2 id="blog-index" className="text-sm font-semibold text-zinc-400">
                  {lead ? t('moreGuides') : t('count', { count: result.total })}
                </h2>
                <div className="mt-2 grid gap-x-10 divide-y divide-white/[0.06] md:grid-cols-2 md:divide-y-0 [&>*]:border-white/[0.06] md:[&>*]:border-t">
                  {rest.map((p) => (
                    <PostCard key={p.id} post={p} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}

        {result.pages > 1 ? (
          <nav className="mt-14 flex flex-wrap items-center justify-center gap-1.5 text-sm" aria-label={t('page', { page: result.page, pages: result.pages })}>
            {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={href({ page: n })}
                aria-current={n === result.page ? 'page' : undefined}
                className={cn(
                  'grid size-10 place-items-center rounded-lg border tabular-nums',
                  n === result.page ? 'border-white/40 bg-white text-zinc-950' : 'border-white/10 text-zinc-300 hover:border-white/30 hover:text-white',
                )}
              >
                {n}
              </Link>
            ))}
          </nav>
        ) : null}
      </main>
      <SiteFooter />
    </>
  )
}
