'use client'

import { useState } from 'react'
import { MessageCircle, Loader2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { usePathname } from '@/i18n/navigation'

/**
 * Live chat (Crisp, 2026-12-05). Shown only when NEXT_PUBLIC_CRISP_WEBSITE_ID
 * is set. Crisp's script, and its cookies, load only after the visitor clicks
 * "Chat with us", so pages stay free of third-party scripts until then (the
 * cookie notice says the site only uses necessary cookies). The CSP in
 * next.config.ts allows Crisp's origins when the ID is set. Hidden in the
 * admin dashboard.
 */
const WEBSITE_ID = process.env.NEXT_PUBLIC_CRISP_WEBSITE_ID

type CrispWindow = Window & {
  $crisp?: unknown[] & { push: (cmd: unknown[]) => void }
  CRISP_WEBSITE_ID?: string
  CRISP_RUNTIME_CONFIG?: { locale: string }
}

export function LiveChat() {
  const t = useTranslations('LiveChat')
  const locale = useLocale()
  const pathname = usePathname()
  const [state, setState] = useState<'idle' | 'loading' | 'open'>('idle')

  if (!WEBSITE_ID || pathname.startsWith('/dashboard/admin') || state === 'open') return null

  function open() {
    const w = window as CrispWindow
    setState('loading')
    w.$crisp = (w.$crisp ?? []) as CrispWindow['$crisp']
    w.CRISP_WEBSITE_ID = WEBSITE_ID
    w.CRISP_RUNTIME_CONFIG = { locale }
    w.$crisp!.push(['do', 'chat:open'])
    w.$crisp!.push(['on', 'session:loaded', () => setState('open')])
    const s = document.createElement('script')
    s.src = 'https://client.crisp.chat/l.js'
    s.async = true
    s.onerror = () => setState('idle')
    document.head.appendChild(s)
  }

  return (
    <button
      type="button"
      onClick={open}
      disabled={state === 'loading'}
      className="fixed bottom-4 end-4 z-40 inline-flex items-center gap-2 rounded-full bg-violet-500 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-black/40 transition-colors hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-80"
    >
      {state === 'loading' ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <MessageCircle className="size-4" aria-hidden />}
      {state === 'loading' ? t('loading') : t('open')}
    </button>
  )
}
