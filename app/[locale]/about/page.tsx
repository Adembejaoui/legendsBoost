import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { aboutPageLd, breadcrumbLd } from '@/lib/seo/structured-data'
import { routing, type Locale } from '@/i18n/routing'

/**
 * About page. Text from the old site's About page (legendsboost.com/about,
 * 2026-12-04), kept at the same address and rewritten to match how this app
 * works (verified boosters, support through order chat and tickets).
 */

type Params = Promise<{ locale: string }>

function toLocale(raw: string): Locale {
  return (routing.locales as readonly string[]).includes(raw) ? (raw as Locale) : routing.defaultLocale
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const t = await getTranslations({ locale, namespace: 'Seo' })
  return pageMetadata({ title: t('aboutTitle'), description: t('aboutDescription'), path: '/about', locale })
}

export default async function AboutPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale)
  setRequestLocale(locale)
  const [t, seo] = await Promise.all([
    getTranslations({ locale, namespace: 'About' }),
    getTranslations({ locale, namespace: 'Seo' }),
  ])
  const team = [
    { title: t('boostersTitle'), items: [t('boosters1'), t('boosters2'), t('boosters3')] },
    { title: t('supportTitle'), items: [t('support1'), t('support2'), t('support3')] },
  ]
  return (
    <>
      <JsonLd
        data={[
          aboutPageLd({ name: seo('aboutTitle'), description: seo('aboutDescription'), locale }),
          breadcrumbLd(
            [
              { name: seo('home'), path: '/' },
              { name: t('eyebrow'), path: '/about' },
            ],
            locale,
          ),
        ]}
      />
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-10">
        <div className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-violet-300">{t('eyebrow')}</div>
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">{t('title')}</h1>

        <div className="mt-16 grid gap-12 border-t border-white/10 pt-12 lg:grid-cols-2 lg:gap-16">
          <section>
            <h2 className="text-2xl font-semibold tracking-tight text-white">{t('welcomeTitle')}</h2>
            <div className="mt-5 max-w-[68ch] space-y-4 text-sm leading-7 text-zinc-400">
              <p>{t('welcome1')}</p>
              <p>{t('welcome2')}</p>
              <p>{t('welcome3')}</p>
            </div>
          </section>
          <section>
            <h2 className="text-2xl font-semibold tracking-tight text-white">{t('whyTitle')}</h2>
            <div className="mt-5 max-w-[68ch] space-y-4 text-sm leading-7 text-zinc-400">
              <p>{t('why1')}</p>
              <p>{t('why2')}</p>
              <p>{t('why3')}</p>
            </div>
          </section>
        </div>

        <section className="mt-16 border-t border-white/10 pt-12">
          <h2 className="text-2xl font-semibold tracking-tight text-white">{t('teamTitle')}</h2>
          <p className="mt-5 max-w-[68ch] text-sm leading-7 text-zinc-400">{t('teamIntro')}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            {team.map((group) => (
              <div key={group.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-6">
                <h3 className="text-lg font-semibold text-white">{group.title}</h3>
                <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-300">
                  {group.items.map((item) => (
                    <li key={item} className="flex gap-3">
                      <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8AA6E]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16 flex flex-col gap-5 border-t border-white/10 pt-12 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-white">{t('ctaTitle')}</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/games" className="rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-400">
              {t('ctaGames')}
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
