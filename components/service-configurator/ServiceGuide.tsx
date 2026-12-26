import { Check } from 'lucide-react'
import { useTranslations } from 'next-intl'
import type { ServiceSeo } from '@/lib/content/seoContent'
import { InlineLinks } from '@/components/seo/InlineLinks'

/**
 * Written guide under the order form (lib/content/seoContent.ts): what the
 * service is, what is included and how ordering works. Texts arrive already
 * translated.
 */
export function ServiceGuide({ service, content, step3 = null, steps: ownSteps = null }: { service: string; content: ServiceSeo; step3?: string | null; steps?: string[] | null }) {
  const t = useTranslations('Service')
  const steps = ownSteps ?? [t('guideStep1', { service }), t('guideStep2'), step3 ?? t('guideStep3'), t('guideStep4')]
  return (
    <section aria-labelledby="service-guide" className="grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
      <article>
        <h2 id="service-guide" className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          {content.heading}
        </h2>
        <div className="mt-4 max-w-[70ch] space-y-3 text-sm leading-7 text-zinc-400">
          {content.paragraphs.map((p) => (
            <p key={p}>
              <InlineLinks text={p} />
            </p>
          ))}
        </div>
        <h3 className="mt-6 text-sm font-semibold text-white">{t('guideIncluded')}</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {content.included.map((item) => (
            <li key={item} className="flex gap-2.5 text-sm leading-6 text-zinc-300">
              <Check className="mt-1 size-4 shrink-0 text-emerald-400" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </article>
      <div className="rounded-xl border border-white/[0.07] bg-[#111319] p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-white">{t('guideHowTitle')}</h3>
        <ol className="mt-4 space-y-4">
          {steps.map((step, i) => (
            <li key={step} className="flex gap-3 text-sm leading-6 text-zinc-400">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-violet-500/15 text-xs font-semibold text-violet-200">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
