'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useLocale, useTranslations } from 'next-intl'
import { BookOpen, Gamepad2, House, LayoutDashboard, LogIn, LogOut, User, UserPlus } from 'lucide-react'
import { Link, usePathname } from '@/i18n/navigation'
import { LanguageSwitcher } from '@/components/layout/LanguageSwitcher'
import { CurrencySwitcher } from '@/components/layout/CurrencySwitcher'
import { cn } from '@/lib/utils'

const links = [
  { key: 'homeLink', href: '/', icon: House },
  { key: 'games', href: '/games', icon: Gamepad2 },
  { key: 'blog', href: '/blog', icon: BookOpen },
] as const

// Bar geometry (px). The bar fills the header and its items share the width equally,
// so the bubble's place is a CSS calc of the bar width: no measuring, right on first paint.
const PAD = 6
const BAR_H = 52
const BUBBLE = 44
const NOTCH_W = 84
const NOTCH_H = 30

// The cut-out under the active item: a smooth bell rising from the bar's bottom edge.
const NOTCH_SVG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${NOTCH_W} ${NOTCH_H}'><path d='M0 ${NOTCH_H}C13 ${NOTCH_H} 15 0 ${NOTCH_W / 2} 0S${NOTCH_W - 13} ${NOTCH_H} ${NOTCH_W} ${NOTCH_H}Z'/></svg>`
)}")`
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

function dashboardHref(role?: string) {
  if (role === 'CUSTOMER') return '/dashboard/customer'
  if (role === 'BOOSTER') return '/dashboard/booster'
  return '/dashboard'
}

function activeFromPath(pathname: string): number {
  if (pathname === '/') return 0
  if (pathname.startsWith('/games')) return 1
  if (pathname.startsWith('/blog')) return 2
  return -1
}

/** True while the visitor scrolls down the page; scrolling up (or the top) shows the header again. */
function useHiddenOnScroll() {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      if (y < 80) setHidden(false)
      else if (y > last + 6) setHidden(true)
      else if (y < last - 6) setHidden(false)
      if (Math.abs(y - last) > 6) last = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return [hidden, setHidden] as const
}

export function SiteHeader() {
  const t = useTranslations('Header')
  const rtl = useLocale() === 'ar'
  const pathname = usePathname()
  const [hidden, setHidden] = useHiddenOnScroll()
  // A click moves the bubble at once, before the next page shows.
  const [picked, setPicked] = useState<{ path: string; index: number } | null>(null)
  const active = picked?.path === pathname ? picked.index : activeFromPath(pathname)

  // Centre of the active item, from the bar's left edge (items run right to left in Arabic).
  const slot = rtl ? links.length - 1 - active : active
  const k = (slot + 0.5) / links.length // centre of the item, as a share of the inner width
  // mask-position % is a share of (bar width - notch width), hence the px correction.
  const notchX = `calc(${k * 100}% + ${PAD - NOTCH_W / 2 + k * (NOTCH_W - 2 * PAD)}px)`
  const bubbleX = `calc(${k} * (100% - ${2 * PAD}px) + ${PAD - BUBBLE / 2}px)`
  const shown = active >= 0
  const motion = `${400}ms ${EASE}`

  return (
    <header
      // Keyboard users always see where focus is.
      onFocus={() => setHidden(false)}
      className={cn(
        'fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-[#0b0c10] via-[#0b0c10]/80 to-transparent transition-transform duration-300 ease-out',
        // The bubble hangs below the header, so slide a bit further than its height.
        hidden && '-translate-y-[130%]'
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 animate-in fade-in slide-in-from-top-4 duration-500 sm:px-8 lg:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label={t('home')}>
          <span className="grid size-9 place-items-center rounded-lg bg-violet-500 text-lg font-black text-white shadow-[0_0_28px_rgba(139,92,246,0.45)]">L</span>
          <span className="hidden text-sm font-semibold tracking-tight text-white sm:inline sm:text-base">
            Legends<span className="text-violet-400">Boost</span>
          </span>
        </Link>

        <nav aria-label={t('mainNav')} className="relative min-w-0 flex-1" style={{ height: BAR_H }}>
          <div
            aria-hidden
            className="absolute inset-0 rounded-2xl bg-[#272836]"
            style={{
              WebkitMaskImage: `${NOTCH_SVG}, linear-gradient(#000 0 0)`,
              maskImage: `${NOTCH_SVG}, linear-gradient(#000 0 0)`,
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskSize: `${NOTCH_W}px ${NOTCH_H}px, 100% 100%`,
              maskSize: `${NOTCH_W}px ${NOTCH_H}px, 100% 100%`,
              // Off the bar entirely when no item is active.
              WebkitMaskPosition: `${shown ? notchX : `${-NOTCH_W * 2}px`} 100%, 0 0`,
              maskPosition: `${shown ? notchX : `${-NOTCH_W * 2}px`} 100%, 0 0`,
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              transition: `mask-position ${motion}, -webkit-mask-position ${motion}`,
            }}
          />
          <span
            aria-hidden
            className="absolute top-0 motion-reduce:transition-none"
            style={{
              width: BUBBLE,
              height: BUBBLE,
              left: bubbleX,
              transform: `translateY(${BAR_H - BUBBLE / 2 - 2}px) scale(${shown ? 1 : 0})`,
              transition: `left ${motion}, transform ${motion}`,
            }}
          >
            {shown && (() => {
              const Icon = links[active].icon
              // Keyed by item: each move replays the hop and the ring.
              return (
                <>
                  <span key={`ring-${active}`} className="nav-ring absolute inset-0 rounded-full border-2 border-violet-400" />
                  <span
                    key={`hop-${active}`}
                    className="nav-hop relative grid size-full place-items-center rounded-full bg-violet-500 text-white shadow-[0_6px_22px_rgba(139,92,246,0.55)]"
                  >
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                </>
              )
            })()}
          </span>
          <ul className="relative flex h-full" style={{ paddingInline: PAD }}>
            {links.map((link, i) => {
              const isActive = i === active
              return (
                <li key={link.key} className="group/item relative min-w-0 flex-1">
                  <Link
                    href={link.href}
                    onClick={() => setPicked({ path: pathname, index: i })}
                    aria-current={isActive ? 'page' : undefined}
                    className="grid h-full w-full place-items-center rounded-xl text-zinc-400 transition-[color,transform] duration-200 hover:text-white active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
                  >
                    <link.icon
                      aria-hidden
                      strokeWidth={1.5}
                      className={cn(
                        'size-5 transition-all duration-300',
                        isActive ? 'scale-50 opacity-0' : 'opacity-100 group-hover/item:-translate-y-0.5 group-hover/item:scale-110'
                      )}
                    />
                    <span className="sr-only">{t(link.key)}</span>
                  </Link>
                  {/* Name of the item: on hover or keyboard focus, never over the bubble. */}
                  {!isActive && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute top-full left-1/2 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-800 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover/item:opacity-100 group-focus-within/item:opacity-100"
                    >
                      {t(link.key)}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-5">
          <div className="hidden items-center gap-5 lg:flex">
            <Suspense fallback={null}>
              <LanguageSwitcher />
            </Suspense>
            <CurrencySwitcher />
          </div>
          <AccountMenu />
        </div>
      </div>
    </header>
  )
}

/** The user icon. Hover (or click, on touch screens) shows the account links. */
function AccountMenu() {
  const t = useTranslations('Header')
  const { data: session, status } = useSession()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Close when clicking or tapping anywhere else, or on Escape.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const user = session?.user
  const role = user?.role
  const authed = status === 'authenticated'
  const dashboardLabel = role === 'BOOSTER' ? t('boosterDashboard') : role === 'ADMIN' ? t('admin') : t('dashboard')
  const initials = (user?.name || user?.email || '?')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const close = () => setOpen(false)
  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-start text-sm text-zinc-300 hover:bg-white/[0.06] hover:text-white'

  return (
    <div ref={ref} className="group/account relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('account')}
        className="grid size-10 place-items-center overflow-hidden rounded-full border border-white/10 bg-[#1c1d26] text-zinc-300 transition-colors hover:border-violet-400/60 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
      >
        {authed && user?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="size-full object-cover" />
        ) : authed ? (
          <span className="text-xs font-semibold text-violet-300">{initials}</span>
        ) : (
          <User className="size-5" strokeWidth={1.5} aria-hidden />
        )}
      </button>

      {/* pt-2 bridges the gap so the menu stays open while the pointer moves onto it. */}
      <div
        className={cn(
          'absolute end-0 top-full z-10 w-60 pt-2 transition-all duration-150',
          open
            ? 'visible translate-y-0 opacity-100'
            : 'invisible -translate-y-1 opacity-0 group-hover/account:visible group-hover/account:translate-y-0 group-hover/account:opacity-100 group-focus-within/account:visible group-focus-within/account:translate-y-0 group-focus-within/account:opacity-100'
        )}
      >
        <div className="rounded-xl border border-white/10 bg-[#15161d] p-1.5 shadow-2xl shadow-black/60">
          {status === 'loading' ? null : authed ? (
            <>
              <p className="truncate px-3 pb-2 pt-1.5 text-xs text-zinc-500">{user?.name || user?.email}</p>
              <Link href={dashboardHref(role)} onClick={close} className={item}>
                <LayoutDashboard className="size-4" aria-hidden />
                {dashboardLabel}
              </Link>
              <button type="button" onClick={() => { close(); signOut({ callbackUrl: '/' }) }} className={item}>
                <LogOut className="size-4 rtl:-scale-x-100" aria-hidden />
                {t('signOut')}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={close} className={item}>
                <LogIn className="size-4 rtl:-scale-x-100" aria-hidden />
                {t('signIn')}
              </Link>
              <Link href="/register" onClick={close} className={item}>
                <UserPlus className="size-4" aria-hidden />
                {t('signUp')}
              </Link>
            </>
          )}
          {/* Small screens: language and currency live here, the header has no room. */}
          <div className="mt-1 flex items-center gap-4 border-t border-white/[0.08] px-3 pb-1.5 pt-3 lg:hidden">
            <Suspense fallback={null}>
              <LanguageSwitcher />
            </Suspense>
            <CurrencySwitcher />
          </div>
        </div>
      </div>
    </div>
  )
}
