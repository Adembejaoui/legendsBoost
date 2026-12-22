import { useTranslations } from 'next-intl'

/**
 * "About us" beside the FAQ of every service page. Text from the old site's
 * service pages (legendsboost.com, 2026-12-05), reworded to match how this app
 * works; messages Service.about* and Service.why*.
 */
export function ServiceAbout({ game, about1 = null, whyExtra = null }: { game: string; about1?: string | null; whyExtra?: string | null }) {
  const t = useTranslations('Service')
  return (
    <section aria-labelledby="service-about">
      <h2 id="service-about" className="mb-4 text-lg font-semibold tracking-tight text-white sm:text-xl">
        {t('aboutTitle')}
      </h2>
      <div className="rounded-xl border border-white/[0.07] bg-[#111319] p-5 sm:p-6">
        <p className="text-[15px] font-medium leading-relaxed text-zinc-100">{t('aboutIntro', { game })}</p>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-400">
          <p>{about1 ?? t('about1')}</p>
          <p>{t('about2', { game })}</p>
          <p>{t('about3')}</p>
        </div>
        <div className="mt-6 border-t border-white/[0.07] pt-5">
          <h3 className="text-sm font-semibold text-white">{t('whyTitle')}</h3>
          <ul className="mt-3 space-y-3 text-sm leading-relaxed text-zinc-400">
            {[t('why1'), t('why2')].map((text) => (
              <li key={text} className="flex gap-3">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-[#C8AA6E]" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          {whyExtra ? <p className="mt-4 text-sm leading-relaxed text-zinc-400">{whyExtra}</p> : null}
        </div>
      </div>
    </section>
  )
}
