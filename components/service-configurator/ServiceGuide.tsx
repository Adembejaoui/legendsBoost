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
    <section aria-labelledby="service-guide" className="sd-two">
      <article>
        <h2 id="service-guide">
          {content.heading}
        </h2>
        <div className="sd-prose mt-6">
          {content.paragraphs.map((p) => (
            <p key={p}>
              <InlineLinks text={p} />
            </p>
          ))}
        </div>
        <h3 className="mt-9">{t('guideIncluded')}</h3>
        <ul className="sd-checks">
          {content.included.map((item) => (
            <li key={item}>
              <Check aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </article>
      <div className="sd-card">
        <h3>{t('guideHowTitle')}</h3>
        <ol className="sd-how mt-3">
          {steps.map((step, i) => (
            <li key={step}>
              <span>{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
