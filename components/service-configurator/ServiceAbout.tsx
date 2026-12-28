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
      <h2 id="service-about">
        {t('aboutTitle')}
      </h2>
      <div>
        <p className="sd-about-lead">{t('aboutIntro', { game })}</p>
        <div className="sd-prose">
          <p>{about1 ?? t('about1')}</p>
          <p>{t('about2', { game })}</p>
          <p>{t('about3')}</p>
        </div>
        <div className="mt-8">
          <h3>{t('whyTitle')}</h3>
          <ul className="sd-prose sd-why mt-3">
            {[t('why1'), t('why2')].map((text) => (
              <li key={text}>
                <span aria-hidden />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          {whyExtra ? <div className="sd-prose mt-4"><p>{whyExtra}</p></div> : null}
        </div>
      </div>
    </section>
  )
}
