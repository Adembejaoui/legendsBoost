'use client'

import { useEffect, useState } from 'react'
import { Check, Link2, Share2 } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'

/**
 * Article page helpers (blog redesign 2026-12-03): a thin reading-progress
 * line in the game's colour, a contents list that marks the section being
 * read, and share buttons. The colour comes from --accent on the page.
 */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [pct, setPct] = useState(0)
  useEffect(() => {
    const el = document.getElementById(targetId)
    if (!el) return
    let frame = 0
    const update = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const done = total <= 0 ? (r.top < 0 ? 1 : 0) : Math.min(1, Math.max(0, -r.top / total))
      setPct(done)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [targetId])
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div className="h-full origin-left bg-[var(--accent)]" style={{ transform: `scaleX(${pct})` }} />
    </div>
  )
}

export function ArticleContents({ items, title }: { items: { id: string; text: string }[]; title: string }) {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null)
  useEffect(() => {
    const headings = items.map((h) => document.getElementById(h.id)).filter((el): el is HTMLElement => !!el)
    if (!headings.length) return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-96px 0px -65% 0px' },
    )
    headings.forEach((h) => io.observe(h))
    return () => io.disconnect()
  }, [items])
  return (
    <nav aria-label={title}>
      <p className="text-sm font-semibold text-white">{title}</p>
      <ol className="mt-3 space-y-0.5 border-s border-white/10 text-sm">
        {items.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? 'location' : undefined}
              className={cn(
                '-ms-px block border-s-2 py-1.5 ps-3 leading-snug transition-colors',
                active === h.id ? 'border-[var(--accent)] text-white' : 'border-transparent text-zinc-500 hover:text-zinc-200',
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function ShareActions({ title, url }: { title: string; url: string }) {
  const t = useTranslations('Blog')
  const [copied, setCopied] = useState(false)
  const [canShare, setCanShare] = useState(false)
  useEffect(() => {
    // Only after mount: the server cannot know whether the device can share.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection after hydration
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])
  const btn =
    'inline-flex h-9 items-center gap-2 rounded-lg border border-white/10 px-3 text-sm text-zinc-300 hover:border-white/30 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white/70'
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        className={btn}
        onClick={() => {
          void navigator.clipboard?.writeText(url).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 1800)
          })
        }}
      >
        {copied ? <Check className="size-4 text-emerald-400" aria-hidden /> : <Link2 className="size-4" aria-hidden />}
        <span aria-live="polite">{copied ? t('copied') : t('copyLink')}</span>
      </button>
      {canShare ? (
        <button type="button" className={btn} onClick={() => void navigator.share({ title, url }).catch(() => {})}>
          <Share2 className="size-4" aria-hidden />
          {t('share')}
        </button>
      ) : (
        <a className={btn} href={`https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer">
          <Share2 className="size-4" aria-hidden />
          {t('shareOnX')}
        </a>
      )}
    </div>
  )
}
