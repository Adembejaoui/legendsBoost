import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { JsonLd } from '@/components/seo/JsonLd'
import { AffiliateApplyForm } from '@/components/affiliates/AffiliateApplyForm'
import { getConfig } from '@/lib/config'
import { formatMoney } from '@/lib/money'
import { pageMetadata } from '@/lib/seo/metadata'
import { breadcrumbLd } from '@/lib/seo/structured-data'
import { routing, type Locale } from '@/i18n/routing'

/**
 * Public "Become an affiliate" page (2026-12-29). The form only sends an
 * application: an admin accepts it and gives the role. The rates shown are the
 * current defaults from Settings, so the page is rendered per request.
 */
export const dynamic = 'force-dynamic'

const PATH = '/become-an-affiliate'

type Params = Promise<{ locale: string }>

function toLocale(raw: string): Locale {
  return (routing.locales as readonly string[]).includes(raw) ? (raw as Locale) : routing.defaultLocale
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = toLocale((await params).locale)
  const t = await getTranslations({ locale, namespace: 'BecomeAffiliate' })
  return pageMetadata({ title: t('metaTitle'), absoluteTitle: true, description: t('metaDescription'), path: PATH, locale })
}

export default async function BecomeAnAffiliatePage({ params }: { params: Params }) {
  const locale = toLocale((await params).locale)
  setRequestLocale(locale)
  const [t, seo, open, first, repeat, days, hold, min] = await Promise.all([
    getTranslations({ locale, namespace: 'BecomeAffiliate' }),
    getTranslations({ locale, namespace: 'Seo' }),
    getConfig('affiliate_enabled'),
    getConfig('affiliate_first_rate_bps'),
    getConfig('affiliate_repeat_rate_bps'),
    getConfig('affiliate_repeat_days'),
    getConfig('affiliate_hold_days'),
    getConfig('affiliate_min_payout_minor'),
  ])
  const how = [
    t('how1', { first: first / 100 }),
    ...(repeat > 0 && days > 0 ? [t('how2', { repeat: repeat / 100, days })] : []),
    t('how3', { hold }),
    t('how4', { min: formatMoney(min, 'EUR') }),
  ]
  return (
    <>
      <JsonLd data={[breadcrumbLd([{ name: seo('home'), path: '/' }, { name: t('eyebrow'), path: PATH }], locale)]} />
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-10">
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl">{t('title')}</h1>
        <p className="mt-6 max-w-[68ch] text-base leading-7 text-zinc-300">{t('intro')}</p>
        <div className="mt-12 grid gap-10 border-t border-white/10 pt-12 lg:grid-cols-2">
          <div className="space-y-10">
            <section>
              <h2 className="text-2xl font-semibold tracking-tight text-white">{t('howTitle')}</h2>
              <ul className="mt-5 space-y-3 text-sm leading-6 text-zinc-300">
                {how.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C8AA6E]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className="text-2xl font-semibold tracking-tight text-white">{t('nextTitle')}</h2>
              <p className="mt-4 max-w-[60ch] text-sm leading-6 text-zinc-300">{t('nextText')}</p>
            </section>
          </div>
          <section className="rounded-xl border border-white/10 bg-white/[0.03] p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-white">{t('formTitle')}</h2>
            {open ? <AffiliateApplyForm /> : <p className="mt-4 text-sm text-zinc-300">{t('closed')}</p>}
          </section>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
