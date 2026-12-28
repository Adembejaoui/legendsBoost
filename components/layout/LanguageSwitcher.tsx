'use client'

import { useEffect, useRef, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { Check, ChevronDown } from 'lucide-react'
import { usePathname, useRouter } from '@/i18n/navigation'
import { LOCALE_NAMES, routing, type Locale } from '@/i18n/routing'
import { Flag } from '@/components/layout/Flag'

/**
 * Language picker with country flags (a native <select> cannot show images).
 * Switching keeps the visitor on the same page (and its query), moves to that
 * language's address (/fr/...) and remembers the choice in the NEXT_LOCALE
 * cookie. Keyboard: arrows, Home/End, Enter, Escape.
 */
export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const t = useTranslations('Language')
  const locale = useLocale() as Locale
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!open) return
    listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const choose = (next: Locale) => {
    setOpen(false)
    buttonRef.current?.focus()
    if (next === locale) return
    const query = searchParams.toString()
    router.replace(query ? `${pathname}?${query}` : pathname, { locale: next, scroll: false })
  }
  const onListKey = (e: React.KeyboardEvent) => {
    const items = [...(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])]
    const at = items.indexOf(document.activeElement as HTMLElement)
    const to = { ArrowDown: Math.min(at + 1, items.length - 1), ArrowUp: Math.max(at - 1, 0), Home: 0, End: items.length - 1 }[e.key]
    if (to !== undefined) {
      e.preventDefault()
      items[to]?.focus()
    } else if (e.key === 'Escape') {
      e.stopPropagation()
      setOpen(false)
      buttonRef.current?.focus()
    } else if (e.key === 'Tab') setOpen(false)
  }

  return (
    <div ref={rootRef} className={`relative text-sm ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('label')}: ${LOCALE_NAMES[locale]}`}
        onClick={() => setOpen((v) => !v)}
        className="flex cursor-pointer items-center gap-2 rounded-md py-1 text-zinc-300 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-violet-400"
      >
        <Flag locale={locale} />
        <span className="whitespace-nowrap">{LOCALE_NAMES[locale]}</span>
        <ChevronDown className={`size-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open ? (
        <ul
          ref={listRef}
          role="listbox"
          aria-label={t('label')}
          onKeyDown={onListKey}
          className="absolute start-0 top-full z-20 mt-2 w-48 rounded-xl border border-white/10 bg-[#15161d] p-1.5 shadow-2xl shadow-black/60"
        >
          {routing.locales.map((l) => (
            <li key={l} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={l === locale}
                tabIndex={-1}
                lang={l}
                onClick={() => choose(l)}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-zinc-300 outline-none hover:bg-white/[0.06] hover:text-white focus-visible:bg-white/[0.08] focus-visible:text-white aria-selected:text-white"
              >
                <Flag locale={l} />
                <span className="flex-1">{LOCALE_NAMES[l]}</span>
                {l === locale ? <Check className="size-4 text-violet-300" aria-hidden /> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
