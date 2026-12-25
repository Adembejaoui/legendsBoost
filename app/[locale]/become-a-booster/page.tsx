import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { JsonLd } from '@/components/seo/JsonLd'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbLd } from '@/lib/seo/structured-data'
import { routing, type Locale } from '@/i18n/routing'

/**
 * Public "Become a booster" page (2026-12-25). Search engines and visitors can
 * read it signed out; the application form itself needs an account. The old
 * site's /booster-application address redirects here (old-site-redirects.ts).
 */

const APPLY = '/dashboard/customer/become-booster'
const PATH = '/become-a-booster'

type Params = Promise<{ locale: string }>

function toLocale(raw: string): Locale {
  return (routing.locales as readonly string[]).includes(raw) ? (raw as Locale) : routing.defaultLocale
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const t = await getTranslations({ locale, namespace: 'BecomeBooster' })
  return pageMetadata({ title: t('metaTitle'), absoluteTitle: true, description: t('metaDescription'), path: PATH, locale })
}

export default async function BecomeABoosterPage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale)
  setRequestLocale(locale)
  const [t, seo] = await Promise.all([
    getTranslations({ locale, namespace: 'BecomeBooster' }),
    getTranslations({ locale, namespace: 'Seo' }),
  ])
  const lists = [
    { title: t('whyTitle'), items: [t('why1'), t('why2'), t('why3')] },
    { title: t('needTitle'), items: [t('need1'), t('need2'), t('need3'), t('need4')] },
  ]
  const steps = [
    { title: t('step1Title'), text: t('step1Text') },
    { title: t('step2Title'), text: t('step2Text') },
    { title: t('step3Title'), text: t('step3Text') },
    { title: t('step4Title'), text: t('step4Text') },
  ]
  const apply = (
    <Link
      href={APPLY}
      prefetch={false}
      className="inline-flex rounded-lg bg-violet-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
    >
      {t('cta')}
    </Link>
  )
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd(
            [
              { name: seo('home'), path: '/' },
              { name: t('eyebrow'), path: PATH },
            ],
            locale,
          ),
        ]}
      />
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-10">
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">{t('title')}</h1>
        <p className="mt-6 max-w-[68ch] text-base leading-7 text-zinc-300">{t('intro')}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          {apply}
          <p className="text-sm text-zinc-400">{t('ctaNote')}</p>
        </div>

        <div className="mt-16 grid gap-6 border-t border-white/10 pt-12 lg:grid-cols-2">
          {lists.map((list) => (
            <section key={list.title} className="rounded-xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
              <h2 className="text-2xl font-semibold tracking-tight text-white">{list.title}</h2>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-zinc-300">
                {list.items.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8AA6E]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section className="mt-16 border-t border-white/10 pt-12">
          <h2 className="text-2xl font-semibold tracking-tight text-white">{t('stepsTitle')}</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden className="text-sm font-semibold text-[#C8AA6E]">{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-sm text-zinc-300">{t('safety')}</p>
        </section>

        <section className="mt-16 flex flex-col items-start gap-5 border-t border-white/10 pt-12 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-white">{t('endTitle')}</h2>
          {apply}
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
