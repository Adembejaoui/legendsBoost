import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { getFormatter, getLocale, getTranslations } from 'next-intl/server'
import { ArrowLeft } from 'lucide-react'
import { SiteHeader } from '@/components/layout/site-header'
import { SiteFooter } from '@/components/layout/site-footer'
import { BlogMarkdown } from '@/components/blog/BlogMarkdown'
import { ServiceEmbed } from '@/components/blog/ServiceEmbed'
import { PostCard, postAccent } from '@/components/blog/PostCard'
import { ArticleContents, ReadingProgress, ShareActions } from '@/components/blog/ArticleChrome'
import { display, reading } from '@/lib/fonts'
import { cn } from '@/lib/utils'
import { Link } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { getGame } from '@/lib/catalog/games'
import { findTranslationSlug, getPublishedPost } from '@/lib/blog/service'
import { splitBody, tableOfContents } from '@/lib/blog/content'
import { blogImageUrl } from '@/lib/blog/image-url'
import { localizedPath } from '@/lib/i18n/alternates'
import { siteUrl } from '@/lib/site/url'
import { clipDescription } from '@/lib/seo/metadata'
import { blogSeo } from '@/lib/seo/blog-overrides'
import { gamePath } from '@/lib/seo/short-paths'

type Params = Promise<{ slug: string }>

async function load(slug: string) {
  const locale = await getLocale()
  const data = await getPublishedPost(locale, slug).catch(() => null)
  return { locale, data }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params
  const { locale, data } = await load(slug)
  if (!data) return { title: 'LegendsBoost' }
  const { post, translations } = data
  const path = `/blog/${post.slug}`
  const languages: Record<string, string> = { [locale]: localizedPath(path, locale) }
  for (const tr of translations) languages[tr.locale] = localizedPath(`/blog/${tr.slug}`, tr.locale)
  const en = translations.find((tr) => tr.locale === routing.defaultLocale)
  languages['x-default'] = locale === routing.defaultLocale ? path : en ? `/blog/${en.slug}` : localizedPath(path, locale)
  const custom = blogSeo(locale, post.slug, post.seoTitle)
  const title = custom?.title ?? post.seoTitle ?? `${post.title} — LegendsBoost`
  const description = clipDescription(custom?.description ?? post.seoDescription ?? post.excerpt)
  const image = post.coverImageId ? blogImageUrl(post.coverImageId) : '/images/og.jpg'
  return {
    title,
    description,
    alternates: { canonical: localizedPath(path, locale), languages },
    openGraph: { type: 'article', title, description, images: [image], publishedTime: post.publishedAt, modifiedTime: post.updatedAt, locale },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

/** One article: table of contents, Markdown body with order boxes, related articles. */
export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params
  const { locale, data } = await load(slug)
  if (!data) {
    // Opened in another language (e.g. after switching): go to that language's version.
    // Permanent, so search engines drop the mixed-language address for the real one.
    const other = await findTranslationSlug(slug, locale).catch(() => null)
    if (other && other !== slug) permanentRedirect(localizedPath(`/blog/${other}`, locale))
    notFound()
  }
  const { post, related } = data
  const [t, format] = await Promise.all([getTranslations('Blog'), getFormatter()])
  const game = post.gameSlug ? getGame(post.gameSlug) : undefined
  const toc = tableOfContents(post.body)
  const blocks = splitBody(post.body)
  const published = new Date(post.publishedAt)
  const updated = new Date(post.updatedAt)
  const showUpdated = updated.getTime() - published.getTime() > 24 * 3600_000

  const base = siteUrl()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: locale,
    mainEntityOfPage: new URL(localizedPath(`/blog/${post.slug}`, locale), base).toString(),
    ...(post.coverImageId ? { image: new URL(blogImageUrl(post.coverImageId), base).toString() } : {}),
    author: { '@type': 'Organization', name: 'LegendsBoost' },
    publisher: { '@type': 'Organization', name: 'LegendsBoost' },
  }

  const accent = postAccent(post.gameSlug)
  const url = new URL(localizedPath(`/blog/${post.slug}`, locale), base).toString()

  return (
    <>
      <SiteHeader />
      <main className="pb-24 pt-24 sm:pt-28" style={{ ['--accent' as string]: accent }}>
        {/* Structured data for search engines (escaped: no "<" can close the script). */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <ReadingProgress targetId="article-body" />

        <header className="mx-auto max-w-6xl px-4 pt-6 sm:px-8">
          <nav aria-label={t('breadcrumb')} className="flex flex-wrap items-center gap-2 text-sm text-zinc-500">
            <Link href="/blog" className="inline-flex items-center gap-1.5 hover:text-white">
              <ArrowLeft className="size-4" aria-hidden />
              {t('backToBlog')}
            </Link>
            {game ? (
              <>
                <span aria-hidden className="text-zinc-700">/</span>
                <Link href={`/blog?game=${game.slug}`} className="font-semibold hover:underline" style={{ color: accent }}>
                  {game.name}
                </Link>
              </>
            ) : null}
          </nav>
          <h1 className={cn(display.className, 'mt-5 max-w-[20ch] text-[2.75rem] font-semibold leading-[0.92] tracking-tight text-white sm:text-7xl')}>{post.title}</h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-8 text-zinc-400">{post.excerpt}</p>
          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            {post.authorName ? (
              <div>
                <dt className="text-zinc-500">{t('writtenBy')}</dt>
                <dd className="font-medium text-zinc-200">{post.authorName}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-zinc-500">{t('published')}</dt>
              <dd className="font-medium text-zinc-200">
                <time dateTime={post.publishedAt}>{format.dateTime(published, { dateStyle: 'long' })}</time>
              </dd>
            </div>
            {showUpdated ? (
              <div>
                <dt className="text-zinc-500">{t('lastUpdated')}</dt>
                <dd className="font-medium text-zinc-200">
                  <time dateTime={post.updatedAt}>{format.dateTime(updated, { dateStyle: 'long' })}</time>
                </dd>
              </div>
            ) : null}
            <div>
              <dt className="text-zinc-500">{t('readingTime')}</dt>
              <dd className="font-medium text-zinc-200">{t('minutes', { count: post.readingMinutes })}</dd>
            </div>
          </dl>
        </header>

        {post.coverImageId ? (
          <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-8">
            {/* eslint-disable-next-line @next/next/no-img-element -- uploaded blog image, served by our own route */}
            <img src={blogImageUrl(post.coverImageId)} alt="" className="aspect-[21/9] w-full rounded-2xl object-cover" style={{ boxShadow: `0 0 0 1px ${accent}33` }} />
          </div>
        ) : (
          <div className="mx-auto mt-10 max-w-6xl px-4 sm:px-8">
            <div className="h-[3px] w-24 rounded-full bg-[var(--accent)]" aria-hidden />
          </div>
        )}

        <div className="mx-auto mt-10 grid max-w-6xl gap-10 px-4 sm:px-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
          <aside className="lg:order-none">
            <div className="space-y-8 lg:sticky lg:top-28">
              {toc.length >= 2 ? (
                <>
                  <details className="rounded-xl border border-white/[0.08] bg-[#11131a] p-4 lg:hidden">
                    <summary className="cursor-pointer text-sm font-semibold text-white">{t('contents')}</summary>
                    <ol className="mt-3 space-y-2 text-sm">
                      {toc.map((h) => (
                        <li key={h.id}>
                          <a href={`#${h.id}`} className="text-zinc-400 hover:text-white">
                            {h.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </details>
                  <div className="hidden lg:block">
                    <ArticleContents items={toc} title={t('contents')} />
                  </div>
                </>
              ) : null}
              <div className="hidden lg:block">
                <p className="mb-3 text-sm font-semibold text-white">{t('shareTitle')}</p>
                <ShareActions title={post.title} url={url} />
              </div>
            </div>
          </aside>

          <div id="article-body" className="min-w-0 max-w-[68ch]">
            <div className={reading.className}>
              {blocks.map((b, i) =>
                b.type === 'markdown' ? <BlogMarkdown key={i} text={b.text} /> : <ServiceEmbed key={i} gameSlug={b.gameSlug} serviceSlug={b.serviceSlug} />,
              )}
            </div>

            {post.tags.length ? (
              <div className="mt-12 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Link key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`} className="rounded-md bg-white/[0.06] px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/10 hover:text-white">
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="mt-8 lg:hidden">
              <ShareActions title={post.title} url={url} />
            </div>

            <section className="mt-14 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11131a] p-6 sm:p-8" style={{ boxShadow: `inset 0 3px 0 ${accent}` }}>
              <h2 className={cn(display.className, 'text-3xl font-semibold leading-none text-white sm:text-4xl')}>{t('ctaTitle')}</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400">{t('ctaText')}</p>
              <Link
                href={game ? gamePath(game.slug) : '/games'}
                className="mt-5 inline-flex h-11 items-center rounded-lg bg-orange-500 px-5 text-sm font-semibold text-white hover:bg-orange-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {game ? t('ctaGame', { game: game.name }) : t('ctaButton')}
              </Link>
            </section>
          </div>
        </div>

        {related.length ? (
          <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-8" aria-labelledby="related">
            <h2 id="related" className={cn(display.className, 'text-3xl font-semibold text-white')}>
              {t('related')}
            </h2>
            <div className="mt-4 grid gap-x-10 md:grid-cols-2 [&>*]:border-t [&>*]:border-white/[0.06]">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter />
    </>
  )
}
