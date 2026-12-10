'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { Loader2, MessageCircle } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useSession } from 'next-auth/react'
import { usePathname } from '@/i18n/navigation'

/**
 * Live chat by tawk.to (2026-12-10, replaces the site's own widget).
 *
 * The widget loads by itself on every page, once the page has settled
 * (browser idle, at most ~1.5 s), so tawk.to triggers such as the welcome
 * message can reach every visitor. Until it is ready, our own "Chat with
 * us" button stands in and opens the chat as soon as it loads.
 *
 * Signed-in users are identified with secure mode (lib/support/tawk.ts):
 * name, email and a server-made hash, plus their role and active order for
 * the agent. Admins never see the widget: they answer in tawk.to.
 *
 * Languages: tawk.to sets a widget's language in its dashboard, so each
 * language can use its own widget, listed in NEXT_PUBLIC_TAWK_WIDGETS as
 * "fr=PROPERTY_ID/WIDGET_ID,ar=PROPERTY_ID/WIDGET_ID". Other languages use
 * NEXT_PUBLIC_TAWK_PROPERTY_ID / NEXT_PUBLIC_TAWK_WIDGET_ID.
 */

type TawkTarget = { propertyId: string; widgetId: string }
type Identity = {
  visitor: { name: string; email: string; hash: string } | null
  attributes: Record<string, string>
  tags: string[]
}
type TawkApi = {
  visitor?: { name: string; email: string; hash: string }
  onLoad?: () => void
  maximize?: () => void
  showWidget?: () => void
  hideWidget?: () => void
  logout?: (cb?: (error?: unknown) => void) => void
  setAttributes?: (attrs: Record<string, string>, cb?: (error?: unknown) => void) => void
  addTags?: (tags: string[], cb?: (error?: unknown) => void) => void
  switchWidget?: (target: TawkTarget, cb?: (error?: unknown) => void) => void
}
declare global {
  interface Window {
    Tawk_API?: TawkApi
    Tawk_LoadStart?: Date
  }
}

const DEFAULT_TARGET: TawkTarget | null =
  process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID && process.env.NEXT_PUBLIC_TAWK_WIDGET_ID
    ? { propertyId: process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID, widgetId: process.env.NEXT_PUBLIC_TAWK_WIDGET_ID }
    : null

/** "fr=prop/widget,ar=prop/widget" → { fr: {...}, ar: {...} }. Bad entries are ignored. */
export function parseTawkWidgets(raw: string | undefined): Record<string, TawkTarget> {
  const out: Record<string, TawkTarget> = {}
  for (const entry of (raw ?? '').split(',')) {
    const m = /^\s*([a-z]{2,3})\s*=\s*([A-Za-z0-9]+)\/([A-Za-z0-9]+)\s*$/.exec(entry)
    if (m) out[m[1]] = { propertyId: m[2], widgetId: m[3] }
  }
  return out
}
const LOCALE_TARGETS = parseTawkWidgets(process.env.NEXT_PUBLIC_TAWK_WIDGETS)

function targetFor(locale: string): TawkTarget | null {
  return LOCALE_TARGETS[locale] ?? DEFAULT_TARGET
}

async function fetchIdentity(): Promise<{ admin?: boolean; identity: Identity | null }> {
  try {
    const res = await fetch('/api/support/tawk-identity', { cache: 'no-store' })
    if (res.ok) return await res.json()
  } catch {
    /* offline: chat as a guest */
  }
  return { identity: null }
}

function applyIdentity(api: TawkApi, identity: Identity | null) {
  if (!identity) return
  const attrs = { ...identity.attributes, ...(identity.visitor ?? {}) }
  if (Object.keys(attrs).length) api.setAttributes?.(attrs)
  if (identity.tags.length) api.addTags?.(identity.tags)
}

export function TawkChat() {
  const t = useTranslations('LiveChat')
  const locale = useLocale()
  const pathname = usePathname()
  const { data: session, status: sessionStatus } = useSession()
  const role = (session?.user as { role?: string } | undefined)?.role
  const userId = (session?.user as { id?: string } | undefined)?.id ?? null
  const [state, setState] = useState<'idle' | 'loading' | 'ready'>('idle')
  const loaded = useRef<{ target: TawkTarget; userId: string | null } | null>(null)
  const openOnReady = useRef(false)
  const starting = useRef(false)
  const [clicked, setClicked] = useState(false)

  const target = targetFor(locale)
  const onAdminPages = pathname.startsWith('/dashboard/admin')
  const disabled = !target || role === 'ADMIN'

  const load = useCallback(
    async (openWhenReady: boolean) => {
      if (openWhenReady) openOnReady.current = true
      if (!target || starting.current || loaded.current || document.getElementById('tawk-script')) return
      starting.current = true
      setState('loading')
      const { admin, identity } = await fetchIdentity()
      starting.current = false
      if (admin) {
        setState('idle')
        return
      }
      loaded.current = { target, userId }
      const api: TawkApi = (window.Tawk_API = window.Tawk_API || {})
      window.Tawk_LoadStart = new Date()
      // Must be set before the script downloads (tawk.to secure mode).
      if (identity?.visitor) api.visitor = identity.visitor
      api.onLoad = () => {
        // Name, email and hash already went in api.visitor: only the extras here.
        if (identity) applyIdentity(api, { ...identity, visitor: null })
        if (openOnReady.current) api.maximize?.()
        setState('ready')
      }
      const s = document.createElement('script')
      s.id = 'tawk-script'
      s.async = true
      s.src = `https://embed.tawk.to/${target.propertyId}/${target.widgetId}`
      s.charset = 'UTF-8'
      s.setAttribute('crossorigin', '*')
      s.onerror = () => {
        loaded.current = null
        s.remove()
        setState('idle')
      }
      document.body.appendChild(s)
    },
    [target, userId]
  )

  // Load for everyone once the page has settled, so it never slows the first paint.
  useEffect(() => {
    if (disabled || sessionStatus === 'loading' || loaded.current) return
    const start = () => void load(false)
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(start, { timeout: 1500 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(start, 1000)
    return () => window.clearTimeout(id)
  }, [disabled, sessionStatus, load])

  // Sign-in / sign-out without a full page load: tell tawk.to who is chatting now.
  useEffect(() => {
    const current = loaded.current
    if (state !== 'ready' || !current || sessionStatus === 'loading' || current.userId === userId) return
    current.userId = userId
    const api = window.Tawk_API
    if (!api) return
    if (!userId) {
      api.logout?.()
      return
    }
    void fetchIdentity().then(({ identity }) => applyIdentity(api, identity))
  }, [state, userId, sessionStatus])

  // Language change: switch to that language's widget.
  useEffect(() => {
    const current = loaded.current
    if (state !== 'ready' || !current || !target) return
    if (current.target.propertyId === target.propertyId && current.target.widgetId === target.widgetId) return
    current.target = target
    window.Tawk_API?.switchWidget?.(target)
  }, [state, target])

  // Admin pages, or an admin signed in after the widget loaded: hide it.
  useEffect(() => {
    if (state !== 'ready') return
    if (onAdminPages || role === 'ADMIN') window.Tawk_API?.hideWidget?.()
    else window.Tawk_API?.showWidget?.()
  }, [state, onAdminPages, role])

  // Once loaded, tawk.to shows its own chat button.
  if (disabled || onAdminPages || state === 'ready') return null
  // The automatic load shows no spinner: only a click on the button does.
  const busy = clicked && state === 'loading'

  return (
    <button
      type="button"
      onClick={() => {
        setClicked(true)
        void load(true)
      }}
      aria-label={t('open')}
      className="fixed bottom-4 end-4 z-40 inline-flex items-center gap-2 rounded-full bg-violet-500 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-black/40 transition-colors hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-80"
    >
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <MessageCircle className="size-4" aria-hidden />}
      <span>{busy ? t('loading') : t('open')}</span>
    </button>
  )
}
