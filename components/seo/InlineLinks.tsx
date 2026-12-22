import { Fragment } from 'react'
import { Link } from '@/i18n/navigation'

const LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g

/**
 * Plain text where [words](/path) becomes a link to a page of the site
 * (SEO texts, lib/seo/english-copy.ts and the home page content). Only
 * site addresses starting with "/" are links; other text stays as it is.
 */
export function InlineLinks({ text }: { text: string }) {
  const parts: React.ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(LINK)) {
    const at = m.index ?? 0
    if (at > last) parts.push(text.slice(last, at))
    parts.push(
      <Link key={at} href={m[2]} className="font-semibold text-violet-300 underline-offset-4 hover:text-violet-200 hover:underline">
        {m[1]}
      </Link>,
    )
    last = at + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <Fragment>{parts}</Fragment>
}
