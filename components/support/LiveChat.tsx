'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, X, Loader2, Headset } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { Link, usePathname } from '@/i18n/navigation'
import { LiveChannel } from '@/lib/realtime/live-client'
import { createBrowserRealtimeClient, fetchRealtimeToken } from '@/lib/chat/realtime-sync'
import { supportChannel } from '@/lib/realtime/channel-names'
import { cn } from '@/lib/utils'

/**
 * The site's own live chat (2026-12-05, replaces Crisp). Free and no third
 * party: quick answers come from a small built-in FAQ; "Talk to our team"
 * opens a conversation that is a support ticket (lib/support/live-chat.ts),
 * answered by admins on the Support page. Talking to a person needs an
 * account. Nothing is requested until the visitor opens the chat.
 */
// The first FIRST_TOPICS are shown straight away, the rest behind "More questions".
const TOPICS = ['order', 'how', 'start', 'safe', 'pause', 'cancel', 'payment', 'discounts', 'booster', 'done', 'losses', 'coaching'] as const
const FIRST_TOPICS = 6
// Answers that point to the order page get a link to the dashboard.
const DASHBOARD_TOPICS = new Set<string>(['order', 'pause', 'booster', 'done'])
type Topic = (typeof TOPICS)[number]

type BotLine = { kind: 'bot' | 'ask'; text: string; link?: 'dashboard' }
interface ChatMessage {
  id: string
  content: string
  mine: boolean
  name: string | null
  createdAt: string
}

const HAS_REALTIME = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
const POLL_MS = 15_000

export function LiveChat() {
  const t = useTranslations('LiveChat')
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'bot' | 'human'>('bot')
  const [lines, setLines] = useState<BotLine[]>([])
  // undefined = not loaded yet, null = signed out
  const [chat, setChat] = useState<{ id: string; messages: ChatMessage[] } | null | undefined>(undefined)
  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [allTopics, setAllTopics] = useState(false)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const lastAskRef = useRef<HTMLDivElement>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/support/live-chat', { cache: 'no-store' })
      if (res.status === 401) {
        setSignedIn(false)
        setChat(null)
        return
      }
      if (!res.ok) return
      const data = (await res.json()) as { admin?: boolean; chat: { id: string; messages: ChatMessage[] } | null }
      setSignedIn(true)
      setIsAdmin(!!data.admin)
      setChat(data.chat ?? null)
      if (data.chat?.messages.length) setMode('human')
    } catch {
      /* offline: the next poll retries */
    }
  }, [])

  // While open on an existing conversation: live updates, polling as a fallback.
  const chatId = chat?.id
  useEffect(() => {
    if (!open || !chatId) return
    let live = false
    const poll = setInterval(() => {
      if (!live && document.visibilityState === 'visible') void load()
    }, POLL_MS)
    const channel = HAS_REALTIME
      ? new LiveChannel({
          channel: supportChannel(chatId),
          events: ['support.message.created'],
          createClient: createBrowserRealtimeClient,
          fetchToken: fetchRealtimeToken,
          onSignal: () => void load(),
          onState: (s) => {
            live = s === 'live'
          },
        })
      : null
    void channel?.start()
    return () => {
      clearInterval(poll)
      void channel?.stop()
    }
  }, [open, chatId, load])

  // Conversation with the team: keep the newest message in view.
  useEffect(() => {
    if (mode === 'human') endRef.current?.scrollIntoView({ block: 'end' })
  }, [chat, mode, open])
  // Quick answers: show the question just asked and its answer, not the buttons below.
  useEffect(() => {
    lastAskRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [lines])

  if (pathname.startsWith('/dashboard/admin')) return null

  function ask(topic: Topic) {
    setLines((l) => [
      ...l,
      { kind: 'ask', text: t(`q.${topic}`) },
      { kind: 'bot', text: t(`a.${topic}`), link: DASHBOARD_TOPICS.has(topic) ? 'dashboard' : undefined },
    ])
  }

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const content = draft.trim()
    if (!content || sending) return
    setSending(true)
    setError(false)
    try {
      const res = await fetch('/api/support/live-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (!res.ok) throw new Error()
      setDraft('')
      await load()
    } catch {
      setError(true)
    } finally {
      setSending(false)
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpen(true)
          // First open: check the session and any open conversation.
          if (signedIn === null) void load()
        }}
        className="fixed bottom-4 end-4 z-40 inline-flex items-center gap-2 rounded-full bg-violet-500 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-black/40 transition-colors hover:bg-violet-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
      >
        <MessageCircle className="size-4" aria-hidden />
        {t('open')}
      </button>
    )
  }

  const bubble = (mine: boolean) =>
    cn(
      'max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm leading-relaxed',
      mine ? 'ms-auto rounded-ee-sm bg-violet-500 text-white' : 'rounded-es-sm bg-white/[0.07] text-white/85'
    )

  return (
    <section
      role="dialog"
      aria-label={t('title')}
      className="fixed bottom-4 end-4 z-40 flex h-[min(32rem,calc(100dvh-2rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0f0d18] shadow-2xl shadow-black/60"
    >
      <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
        <span className="grid size-9 place-items-center rounded-full bg-violet-500/15 text-violet-300">
          <Headset className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-white">{t('title')}</p>
          <p className="truncate text-xs text-white/50">{mode === 'human' ? t('humanSubtitle') : t('subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t('close')}
          className="grid size-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" aria-hidden />
        </button>
      </header>

      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4" aria-live="polite">
        {mode === 'bot' ? (
          <>
            <p className={bubble(false)}>{t('greeting')}</p>
            {lines.map((l, i) => (
              <div key={i} ref={i === lines.length - 2 ? lastAskRef : undefined} className={bubble(l.kind === 'ask')}>
                {l.text}
                {l.link === 'dashboard' && (
                  <Link href="/dashboard" className="mt-1 block font-medium text-violet-300 underline-offset-2 hover:underline">
                    {t('openDashboard')}
                  </Link>
                )}
              </div>
            ))}
            <div className="flex flex-wrap gap-2 pt-2">
              {(allTopics ? TOPICS : TOPICS.slice(0, FIRST_TOPICS)).map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => ask(topic)}
                  className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/80 hover:border-violet-400/60 hover:text-white"
                >
                  {t(`q.${topic}`)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAllTopics((v) => !v)}
                className="rounded-full border border-dashed border-white/20 px-3 py-1.5 text-xs text-white/60 hover:text-white"
              >
                {allTopics ? t('fewer') : t('more')}
              </button>
              <button
                type="button"
                onClick={() => setMode('human')}
                className="rounded-full bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
              >
                {t('human')}
              </button>
            </div>
          </>
        ) : signedIn === null || chat === undefined ? (
          <div className="grid h-full place-items-center text-white/50">
            <Loader2 className="size-5 animate-spin" aria-label={t('loading')} />
          </div>
        ) : isAdmin ? (
          <div className="space-y-3">
            <p className={bubble(false)}>{t('adminText')}</p>
            <Link
              href="/dashboard/admin?tab=support"
              className="inline-flex rounded-full bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:bg-violet-400"
            >
              {t('adminLink')}
            </Link>
          </div>
        ) : !signedIn ? (
          <div className="space-y-3">
            <p className={bubble(false)}>{t('signInText')}</p>
            <Link
              href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
              className="inline-flex rounded-full bg-violet-500 px-4 py-2 text-sm font-medium text-white hover:bg-violet-400"
            >
              {t('signIn')}
            </Link>
          </div>
        ) : (
          <>
            <p className={bubble(false)}>{t('humanIntro')}</p>
            {chat?.messages.map((m) => (
              <div key={m.id}>
                {!m.mine && m.name && <p className="mb-0.5 text-[11px] text-white/40">{m.name}</p>}
                <p className={bubble(m.mine)}>{m.content}</p>
              </div>
            ))}
            {chat && chat.messages.length > 0 && chat.messages.every((m) => m.mine) && (
              <p className="pt-1 text-center text-xs text-white/40">{t('waiting')}</p>
            )}
          </>
        )}
        <div ref={endRef} />
      </div>

      {mode === 'human' && signedIn && !isAdmin && (
        <form onSubmit={send} className="border-t border-white/10 p-3">
          {error && <p className="mb-2 text-xs text-red-300">{t('sendFailed')}</p>}
          <div className="flex items-end gap-2">
            <label className="sr-only" htmlFor="live-chat-input">
              {t('placeholder')}
            </label>
            <textarea
              id="live-chat-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  e.currentTarget.form?.requestSubmit()
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder={t('placeholder')}
              className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-violet-400/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              aria-label={t('send')}
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-500 text-white hover:bg-violet-400 disabled:opacity-50"
            >
              {sending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4 rtl:-scale-x-100" aria-hidden />}
            </button>
          </div>
        </form>
      )}
      {mode === 'human' && (
        <button
          type="button"
          onClick={() => setMode('bot')}
          className="border-t border-white/10 py-2 text-xs text-white/50 hover:text-white"
        >
          {t('back')}
        </button>
      )}
    </section>
  )
}
