'use client'

import { useEffect, useState } from 'react'
import { BellRing } from 'lucide-react'
import { useTranslations } from 'next-intl'

/**
 * On/off switch for browser push notifications (Notifications page,
 * 2026-12-05). Registers /sw.js, asks the browser for permission and sends
 * the subscription to /api/push/subscribe. Hidden when push is not set up
 * (no NEXT_PUBLIC_VAPID_PUBLIC_KEY) or the browser cannot do it.
 */
const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

type State = 'checking' | 'unsupported' | 'blocked' | 'off' | 'on' | 'working'

function keyBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + '='.repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  const raw = atob(padded)
  const out = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i)
  return out
}

export function PushToggle() {
  const t = useTranslations('Push')
  const [state, setState] = useState<State>('checking')
  const [error, setError] = useState(false)

  useEffect(() => {
    if (!PUBLIC_KEY || !('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setState('unsupported')
      return
    }
    if (Notification.permission === 'denied') {
      setState('blocked')
      return
    }
    navigator.serviceWorker
      .getRegistration('/sw.js')
      .then((reg) => reg?.pushManager.getSubscription())
      .then((sub) => setState(sub ? 'on' : 'off'))
      .catch(() => setState('off'))
  }, [])

  async function turnOn() {
    setError(false)
    setState('working')
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        setState(permission === 'denied' ? 'blocked' : 'off')
        return
      }
      const reg = await navigator.serviceWorker.register('/sw.js')
      await navigator.serviceWorker.ready
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUBLIC_KEY!) }))
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub.toJSON()),
      })
      if (!res.ok) throw new Error('save failed')
      setState('on')
    } catch {
      setError(true)
      setState('off')
    }
  }

  async function turnOff() {
    setError(false)
    setState('working')
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js')
      const sub = await reg?.pushManager.getSubscription()
      if (sub) {
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        })
        await sub.unsubscribe()
      }
      setState('off')
    } catch {
      setError(true)
      setState('on')
    }
  }

  if (state === 'checking' || state === 'unsupported') return null

  return (
    <section className="mb-5 flex flex-col gap-3 rounded-xl border border-white/10 bg-[#111319] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <BellRing className="mt-0.5 size-5 shrink-0 text-violet-300" aria-hidden />
        <div>
          <h2 className="text-sm font-semibold text-white">{t('title')}</h2>
          <p className="mt-0.5 text-sm text-zinc-400">
            {state === 'blocked' ? t('blocked') : state === 'on' ? t('onText') : t('offText')}
          </p>
          {error ? <p className="mt-1 text-xs text-rose-400">{t('error')}</p> : null}
        </div>
      </div>
      {state !== 'blocked' ? (
        <button
          type="button"
          onClick={state === 'on' ? turnOff : turnOn}
          disabled={state === 'working'}
          className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${
            state === 'on' ? 'border border-white/15 text-zinc-200 hover:bg-white/5' : 'bg-violet-500 text-white hover:bg-violet-400'
          }`}
        >
          {state === 'on' ? t('turnOff') : t('turnOn')}
        </button>
      ) : null}
    </section>
  )
}
