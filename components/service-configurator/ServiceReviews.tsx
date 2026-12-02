import { BadgeCheck, Star } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import type { ServiceReviews as ServiceReviewsData } from '@/lib/reviews/service'

function Stars({ value, className = 'size-3.5' }: { value: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-hidden>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} className={`${className} ${n <= Math.round(value) ? 'text-amber-400' : 'text-zinc-600'}`} fill={n <= Math.round(value) ? 'currentColor' : 'none'} />
      ))}
    </span>
  )
}

/**
 * Customer reviews on the service page (2026-12-02): average and the latest
 * verified reviews (only customers of a completed order can review).
 */
export function ServiceReviews({ data }: { data: ServiceReviewsData | null }) {
  const t = useTranslations('Service')
  const locale = useLocale()
  if (!data) return null
  const date = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <section aria-labelledby="service-reviews" className="mb-5 rounded-xl border border-white/10 bg-[#111319] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="service-reviews" className="text-base font-semibold text-white">
            {t('reviewsTitle')}
          </h2>
          <p className="text-xs text-zinc-500">{data.scope === 'game' ? t('reviewsScopeGame') : t('reviewsScopeService')}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-white">{data.average.toFixed(1)}</span>
          <div>
            <Stars value={data.average} className="size-4" />
            <p className="text-[11px] text-zinc-500">{t('reviewsCount', { count: data.count })}</p>
          </div>
          <span className="sr-only">{t('reviewsAverage', { average: data.average.toFixed(1) })}</span>
        </div>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {data.latest.map((r) => (
          <li key={r.id} className="rounded-lg border border-white/[0.06] bg-black/20 p-3">
            <div className="flex items-center justify-between gap-2">
              <Stars value={r.rating} />
              <span className="text-[11px] text-zinc-500">{date(r.createdAt)}</span>
            </div>
            {r.text ? <p className="mt-2 line-clamp-4 text-sm text-zinc-300">{r.text}</p> : null}
            {r.tags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1">
                {r.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="rounded bg-white/5 px-1.5 py-0.5 text-[11px] text-zinc-400">
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
            <p className="mt-2 flex items-center gap-1 text-[11px] text-emerald-300/80">
              <BadgeCheck className="size-3.5" aria-hidden /> {t('reviewsVerified')}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
