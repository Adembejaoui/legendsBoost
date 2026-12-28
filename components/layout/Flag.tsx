import type { Locale } from '@/i18n/routing'

/** Three equal stripes. */
const bars = (a: string, b: string, c: string, vertical: boolean) =>
  [a, b, c].map((fill, i) => (vertical ? <rect key={i} x={i * 8} width="8" height="16" fill={fill} /> : <rect key={i} y={(i * 16) / 3} width="24" height="5.34" fill={fill} />))
/** Nordic cross. */
const cross = (field: string, outer: string, inner?: string) => (
  <>
    <rect width="24" height="16" fill={field} />
    <path d="M9 0v16M0 8h24" stroke={outer} strokeWidth={inner ? 4 : 3} />
    {inner ? <path d="M9 0v16M0 8h24" stroke={inner} strokeWidth="2" /> : null}
  </>
)

/**
 * Drawn here because Windows shows no emoji flags. English: United Kingdom;
 * Arabic: United Arab Emirates (the site also sells in AED).
 */
const FLAGS: Record<Locale, React.ReactNode> = {
  en: (
    <>
      <rect width="24" height="16" fill="#012169" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#fff" strokeWidth="3.2" />
      <path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" strokeWidth="1.2" />
      <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="5" />
      <path d="M12 0v16M0 8h24" stroke="#c8102e" strokeWidth="3" />
    </>
  ),
  fr: bars('#0055a4', '#fff', '#ef4135', true),
  es: (
    <>
      <rect width="24" height="16" fill="#c60b1e" />
      <rect y="4" width="24" height="8" fill="#ffc400" />
    </>
  ),
  de: bars('#1a1a1a', '#dd0000', '#ffce00', false),
  it: bars('#009246', '#fff', '#ce2b37', true),
  sv: cross('#006aa7', '#fecc00'),
  nb: cross('#ba0c2f', '#fff', '#00205b'),
  pl: (
    <>
      <rect width="24" height="8" fill="#fff" />
      <rect y="8" width="24" height="8" fill="#dc143c" />
    </>
  ),
  ru: bars('#fff', '#0039a6', '#d52b1e', false),
  ar: (
    <>
      {bars('#00732f', '#fff', '#1a1a1a', false)}
      <rect width="6.5" height="16" fill="#ff0000" />
    </>
  ),
}

/** Country flag of a site language; decorative, the language name is always next to it. */
export function Flag({ locale, className = '' }: { locale: Locale; className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={`h-3.5 w-[21px] shrink-0 overflow-hidden rounded-[3px] ring-1 ring-white/20 ${className}`} aria-hidden>
      {FLAGS[locale]}
    </svg>
  )
}
