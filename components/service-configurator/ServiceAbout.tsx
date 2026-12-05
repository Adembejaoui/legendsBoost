import { useTranslations } from 'next-intl'

/**
 * "About us" under the FAQ of every service page. Text from the old site's
 * service pages (legendsboost.com, 2026-12-05), reworded to match how this app
 * works; messages Service.about* and Service.why*.
 */
export function ServiceAbout({ game }: { game: string }) {
  const t = useTranslations('Service')
  return (
    <section aria-labelledby="service-about" className="rounded-xl border border-white/10 bg-[#111319] p-4 sm:p-5">
      <h2 id="service-about" className="text-base font-semibold text-white">
        {t('aboutTitle')}
      </h2>
      <div className="mt-3 grid gap-6 md:grid-cols-2">
        <div className="space-y-3 text-sm leading-relaxed text-zinc-400">
          <p className="font-medium text-zinc-200">{t('aboutIntro', { game })}</p>
          <p>{t('about1')}</p>
          <p>{t('about2', { game })}</p>
          <p>{t('about3')}</p>
        </div>
        <div className="space-y-3 text-sm leading-relaxed text-zinc-400">
          <h3 className="font-medium text-zinc-200">{t('whyTitle')}</h3>
          <p>{t('why1')}</p>
          <p>{t('why2')}</p>
        </div>
      </div>
    </section>
  )
}
