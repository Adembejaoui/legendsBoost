import { ChevronDown } from 'lucide-react'
import type { FaqItem } from '@/lib/content/faqAC'
import { useTranslations } from 'next-intl'

/** FAQ under the order form (text in lib/content/faqAC.ts). */
export function ServiceFaq({ title, items }: { title: string; items: FaqItem[] }) {
  const t = useTranslations('Service')
  if (items.length === 0) return null
  return (
    <section aria-labelledby="service-faq">
      <h2 id="service-faq">
        {t('faqTitle', { title })}
      </h2>
      <div className="sd-faq">
        {items.map((item) => (
          <details key={item.question}>
            <summary>
              {item.question}
              <ChevronDown aria-hidden />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
