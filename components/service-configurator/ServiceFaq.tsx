import { ChevronDown } from 'lucide-react'
import type { FaqItem } from '@/lib/content/faqAC'
import { useTranslations } from 'next-intl'

/** FAQ under the order form (text in lib/content/faqAC.ts). */
export function ServiceFaq({ title, items }: { title: string; items: FaqItem[] }) {
  const t = useTranslations('Service')
  if (items.length === 0) return null
  return (
    <section aria-labelledby="service-faq">
      <h2 id="service-faq" className="mb-4 text-lg font-semibold tracking-tight text-white sm:text-xl">
        {t('faqTitle', { title })}
      </h2>
      <div className="space-y-2">
        {items.map((item) => (
          <details
            key={item.question}
            className="group rounded-xl border border-white/[0.07] bg-[#111319] transition-colors open:border-white/15 open:bg-[#151822] hover:border-white/15"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3.5 text-sm font-medium text-zinc-100 marker:hidden focus-visible:rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400 sm:px-5 [&::-webkit-details-marker]:hidden">
              {item.question}
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/[0.05] text-zinc-400 transition-transform group-open:rotate-180 group-open:text-white">
                <ChevronDown className="size-4" aria-hidden />
              </span>
            </summary>
            <p className="px-4 pb-4 text-sm leading-relaxed text-zinc-400 sm:px-5">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}
