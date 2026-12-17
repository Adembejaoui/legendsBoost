'use client'

import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { normalizeHref, type LinkTarget } from '@/lib/blog/links'
import { cn } from '@/lib/utils'

interface Props {
  initialText: string
  initialHref: string
  /** Changing an existing link (shows "Remove link"). */
  editing: boolean
  targets: LinkTarget[]
  siteHost: string
  onSave: (text: string, href: string) => void
  onRemove: () => void
  onClose: () => void
}

const input = 'w-full rounded-md border border-white/10 bg-[#0b0c10] px-3 py-2 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-violet-400/60'
const labelCls = 'mb-1 block text-xs font-medium text-zinc-300'

/** Text and destination of a link in an article: a page picked from the list, or any address. */
export function LinkDialog({ initialText, initialHref, editing, targets, siteHost, onSave, onRemove, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [text, setText] = useState(initialText)
  const [href, setHref] = useState(initialHref)
  const [query, setQuery] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const el = ref.current
    el?.showModal()
    return () => el?.close()
  }, [])

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = targets.filter((t) => {
    const hay = `${t.group} ${t.label} ${t.href}`.toLowerCase()
    return words.every((w) => hay.includes(w))
  })
  const groups = [...new Set(shown.map((t) => t.group))]

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim()) return setError('Add the text of the link.')
    const address = normalizeHref(href, siteHost)
    if (!address) return setError('Choose a page from the list, or type an address like /games or https://example.com.')
    onSave(text, address)
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="link-dialog-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-white/10 bg-[#111319] p-0 text-white backdrop:bg-black/70"
    >
      <form onSubmit={submit} noValidate className="space-y-4 p-5">
        <h2 id="link-dialog-title" className="text-lg font-semibold">{editing ? 'Change link' : 'Add a link'}</h2>
        <div>
          <label className={labelCls} htmlFor="link-text">Text shown to the reader</label>
          <input id="link-text" className={input} value={text} onChange={(e) => setText(e.target.value)} placeholder="our rank boost" />
        </div>
        <div>
          <label className={labelCls} htmlFor="link-search">Page to open</label>
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-2.5 size-4 text-zinc-500" aria-hidden />
            <input
              id="link-search"
              className={cn(input, 'ps-9')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              // Enter searches here; it must not save the link by accident.
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.preventDefault()
              }}
              placeholder="Search pages, games, services, articles"
            />
          </div>
          <div className="mt-2 h-56 overflow-y-auto rounded-md border border-white/10 bg-[#0b0c10] p-1">
            {groups.map((g) => (
              <div key={g} role="group" aria-label={g}>
                <p className="px-2 pb-1 pt-2 text-xs text-zinc-500">{g}</p>
                {shown
                  .filter((t) => t.group === g)
                  .map((t) => (
                    <button
                      key={t.href}
                      type="button"
                      aria-pressed={href === t.href}
                      onClick={() => {
                        setHref(t.href)
                        setError(null)
                        if (!text.trim()) setText(t.label)
                      }}
                      className={cn('block w-full rounded px-2 py-1.5 text-start text-sm', href === t.href ? 'bg-violet-500/25 text-white' : 'text-zinc-300 hover:bg-white/5')}
                    >
                      {t.label}
                      <span className="block truncate text-xs text-zinc-500">{t.href}</span>
                    </button>
                  ))}
              </div>
            ))}
            {shown.length === 0 ? <p className="p-3 text-sm text-zinc-500">No page found. You can type the address below.</p> : null}
          </div>
        </div>
        <div>
          <label className={labelCls} htmlFor="link-href">Address (filled from the list, or type your own)</label>
          <input id="link-href" className={input} value={href} onChange={(e) => setHref(e.target.value)} placeholder="/games or https://example.com" spellCheck={false} />
          <p className="mt-1 text-xs text-zinc-500">Site pages open in the same tab and in the reader&apos;s language. Other websites open in a new tab.</p>
        </div>
        {error ? <p role="alert" className="text-xs text-rose-300">{error}</p> : null}
        <div className="flex items-center gap-2">
          {editing ? (
            <button type="button" onClick={onRemove} className="rounded-md px-3 py-2 text-sm text-rose-300 hover:bg-rose-500/10">
              Remove link
            </button>
          ) : null}
          <button type="button" onClick={onClose} className="ms-auto rounded-md border border-white/15 px-3 py-2 text-sm hover:bg-white/5">
            Cancel
          </button>
          <button type="submit" className="rounded-md bg-violet-500 px-3 py-2 text-sm font-semibold hover:bg-violet-400">
            {editing ? 'Save link' : 'Add link'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
