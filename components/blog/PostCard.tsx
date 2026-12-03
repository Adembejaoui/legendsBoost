import { useFormatter, useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { getGame } from '@/lib/catalog/games'
import { blogImageUrl } from '@/lib/blog/image-url'
import type { BlogListItem } from '@/lib/blog/service'
import { display } from '@/lib/fonts'
import { cn } from '@/lib/utils'

/** The game colour of a post; posts without a game use the site violet. */
export function postAccent(gameSlug: string | null): string {
  return (gameSlug && getGame(gameSlug)?.accent) || '#8b5cf6'
}

function Cover({ post, className }: { post: BlogListItem; className?: string }) {
  const accent = postAccent(post.gameSlug)
  const game = post.gameSlug ? getGame(post.gameSlug) : undefined
  return (
    <div className={cn('relative overflow-hidden bg-[#14161f]', className)} style={{ backgroundColor: `${accent}1f` }}>
      {post.coverImageId ? (
        // eslint-disable-next-line @next/next/no-img-element -- uploaded blog image, served by our own route
        <img src={blogImageUrl(post.coverImageId)} alt="" loading="lazy" className="h-full w-full object-cover" />
      ) : game ? (
        // eslint-disable-next-line @next/next/no-img-element -- static game art
        <>
          <img src={game.image} alt="" loading="lazy" className="h-full w-full object-cover opacity-70" />
          <span aria-hidden className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${accent}55, transparent 60%), linear-gradient(to top, #11131a, transparent 70%)` }} />
        </>
      ) : null}
    </div>
  )
}

function Meta({ post, className }: { post: BlogListItem; className?: string }) {
  const t = useTranslations('Blog')
  const format = useFormatter()
  return (
    <p className={cn('flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500', className)}>
      <time dateTime={post.publishedAt}>{format.dateTime(new Date(post.publishedAt), { dateStyle: 'medium' })}</time>
      <span>{t('minutes', { count: post.readingMinutes })}</span>
    </p>
  )
}

/**
 * The newest guide, shown large at the top of the blog (2026-12-03 redesign):
 * cover beside a condensed headline, tinted with its game's colour.
 */
export function LeadStory({ post }: { post: BlogListItem }) {
  const t = useTranslations('Blog')
  const accent = postAccent(post.gameSlug)
  const game = post.gameSlug ? getGame(post.gameSlug) : undefined
  return (
    <article className="group relative grid overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131a] has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-white/70 lg:grid-cols-[1.35fr_1fr]">
      <Cover post={post} className="aspect-[16/9] lg:aspect-auto lg:min-h-[22rem]" />
      <div className="relative flex flex-col justify-center gap-4 p-6 sm:p-9" style={{ boxShadow: `inset 3px 0 0 ${accent}` }}>
        {game ? (
          <p className="text-sm font-semibold" style={{ color: accent }}>
            {game.name}
          </p>
        ) : null}
        <h2 className={cn(display.className, 'text-[2.4rem] font-semibold leading-[0.95] tracking-tight text-white sm:text-5xl')}>
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 focus-visible:outline-none">
            {post.title}
          </Link>
        </h2>
        <p className="max-w-[52ch] text-[15px] leading-7 text-zinc-400">{post.excerpt}</p>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Meta post={post} />
          <span className="text-sm font-semibold text-white underline decoration-2 underline-offset-4 group-hover:decoration-[var(--lead)]" style={{ ['--lead' as string]: accent, textDecorationColor: `${accent}99` }}>
            {t('readGuide')}
          </span>
        </div>
      </div>
    </article>
  )
}

/**
 * One article in the blog index and under "Related articles": a row with a
 * small cover and a stripe in its game's colour, not a card in a grid.
 */
export function PostCard({ post }: { post: BlogListItem }) {
  const accent = postAccent(post.gameSlug)
  const game = post.gameSlug ? getGame(post.gameSlug) : undefined
  return (
    <article className="group relative flex gap-4 py-5 ps-4 has-[a:focus-visible]:outline has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-white/70" style={{ boxShadow: `inset 2px 0 0 ${accent}66` }}>
      <Cover post={post} className="hidden h-[5.5rem] w-32 shrink-0 rounded-md sm:block" />
      <div className="min-w-0 flex-1">
        {game ? (
          <p className="mb-1 text-xs font-semibold" style={{ color: accent }}>
            {game.shortName}
          </p>
        ) : null}
        <h3 className="text-[1.05rem] font-semibold leading-snug text-white">
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-white/40 group-hover:underline-offset-4 focus-visible:outline-none">
            {post.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-6 text-zinc-400">{post.excerpt}</p>
        <Meta post={post} className="mt-2" />
      </div>
    </article>
  )
}
