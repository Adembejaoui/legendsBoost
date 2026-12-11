'use client'

/**
 * Checkout step 3 panel: live server quote + ONE action, "Continue to Payment",
 * which goes straight to Stripe Checkout (step 4). No review page in between.
 *
 *   1. validate the configuration (required fields, client-side; the server
 *      re-validates everything);
 *   2. use the live quote for exactly this configuration, or refresh it;
 *   3. create the order through POST /api/orders with an Idempotency-Key that
 *      is bound to this exact request: a double click, a retry or coming back
 *      from Stripe replays the SAME order instead of creating another;
 *   4. create the Stripe Checkout Session (POST /api/orders/:id/checkout);
 *   5. redirect to Stripe. If step 4 fails, the unpaid order is kept and the
 *      same button retries safely (same key -> same order).
 *
 * Not signed in: an email field appears and steps 3-4 are one call to
 * POST /api/orders/guest (guest checkout, lib/checkout/guest.ts). An email
 * that already has an account asks the visitor to sign in instead.
 *
 * Prices are never computed here: every amount shown comes from the server.
 */
import type { CheckoutMode, CheckoutOption, ChampionsRolesConfig } from '@/lib/config/checkout-options'
import { useEffect, useMemo, useRef, useState } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { Link } from "@/i18n/navigation";
import Image from 'next/image'
import { ArrowRight, Loader2, Lock, ShoppingCart, User, UserRound, Users } from 'lucide-react'
import { CheckoutOptionRow } from './CheckoutOptionRow'
import { ChampionsRolesModal } from './ChampionsRolesModal'
import { champions as championCatalog } from '@/lib/catalog/champions'
import { getTier } from '@/lib/catalog/rank-systems'
import { getCheckoutConfig, getCheckoutOptionsForMode } from '@/lib/config/checkout-options'
import { formatMoney } from '@/lib/money'
import { evaluateOrderEligibility } from '@/lib/orders/order-eligibility'
import { OAuthButtons, type OAuthProvider } from '@/components/auth/oauth-buttons'
import { newIdempotencyKey, patchCheckout, readCheckout, type StoredCheckout } from '@/lib/checkout/session-state'
import { PREFERRED_BOOSTER_KEY } from '@/components/boosters/ChooseBoosterButton'
import { redirectToStripeCheckout } from '@/lib/checkout/redirect'
import { useTranslations } from 'next-intl'
import { rankLabel, useCatalogText } from '@/lib/i18n/catalog'
import { useCurrency } from '@/lib/currency/client'
import { isVpnCountry } from '@/lib/catalog/vpn-countries'
import { VpnCountryDialog } from './VpnCountryPicker'

interface CheckoutPanelProps {
  game: { slug: string; name: string; accent?: string }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- serialized offer from the server page
  offer: any
  values: Record<string, unknown>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- rank systems passed through for display
  rankSystems: any[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- legacy callback shape
  onOrderCreated?: (order: any) => void
}

type Selections = { solo: Record<string, boolean>; duo: Record<string, boolean> }
type QuoteLine = { code: string; label: string; amount: number }
type ServerQuote = {
  totalAmount: number
  currency: string
  lines?: QuoteLine[]
  estimate?: { hours: number; label: string } | null
  discountAmount?: number
  subtotalAmount?: number
  coupon?: { code: string; applied: boolean; reason?: string } | null
  /** "Spend more, save more" (2026-12-02): size tier, whether applied, next tier. */
  volume?: { bps: number; amount: number; applied: boolean; next: { bps: number; minAmount: number; remaining: number } | null } | null
  /** Cashback (2026-11-24): part paid with it, the customer's balance, what this order earns. */
  cashbackAmount?: number
  cashback?: { available: number; applied: number } | null
  cashbackEarn?: number
  /** Price of every extra of the selected mode (shown before it is switched on). */
  optionAmounts?: Record<string, number>
}
type QuoteOutcome = { kind: 'ok'; quote: ServerQuote } | { kind: 'error'; error: string } | { kind: 'signin' }
type QuoteResult = QuoteOutcome & { payloadJson: string }
type Phase = 'idle' | 'quoting' | 'creating' | 'paying' | 'redirecting'

const QUOTE_DEBOUNCE_MS = 350
// Light check only; the server validates the address properly.
const GUEST_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function requestQuote(payloadJson: string, fallbackError: string, signal?: AbortSignal): Promise<QuoteOutcome> {
  const res = await fetch('/api/orders/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payloadJson, signal })
  const data = await res.json().catch(() => ({}))
  if (res.status === 401) return { kind: 'signin' }
  if (!res.ok) return { kind: 'error', error: data.error || fallbackError }
  return { kind: 'ok', quote: data.quote as ServerQuote }
}

function loginHref() {
  // Back to this exact page; the configuration itself is restored from sessionStorage.
  const path = typeof window === 'undefined' ? '/games' : window.location.pathname + window.location.search
  return `/login?callbackUrl=${encodeURIComponent(path)}`
}

export function CheckoutPanel({ game, offer, values, rankSystems, onOrderCreated }: CheckoutPanelProps) {
  const t = useTranslations('Checkout')
  const ct = useCatalogText()
  // Priced and charged in the visitor's currency (header picker).
  const currency = useCurrency()
  const config = getCheckoutConfig(game.slug, offer.serviceSlug)
  const enabledModes = useMemo(() => (config?.modes ?? []).filter((m) => m.enabled), [config])
  const [mode, setMode] = useState<CheckoutMode>(() => (enabledModes[0]?.id as CheckoutMode) ?? 'solo')
  const [extrasByMode, setExtrasByMode] = useState<Selections>({ solo: {}, duo: {} })
  const [championsRolesByMode, setChampionsRolesByMode] = useState<Record<CheckoutMode, ChampionsRolesConfig>>({
    solo: { roles: [], champions: [] },
    duo: { roles: [], champions: [] },
  })
  const [modalOpen, setModalOpen] = useState(false)
  const [quoteResult, setQuoteResult] = useState<QuoteResult | null>(null)
  const [phase, setPhase] = useState<Phase>('idle')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  // Discount code: the draft typed in the field, and the code sent to the server.
  const [couponDraft, setCouponDraft] = useState('')
  const [couponCode, setCouponCode] = useState<string | null>(null)
  // Pay part of the order with cashback (the server decides the amount).
  const [useCashback, setUseCashback] = useState(false)
  const [lastCouponError, setLastCouponError] = useState<string | null>(null)
  // No risk checkbox at checkout (client decision 2026-11-19).
  const [otpModalOpen, setOtpModalOpen] = useState(false)
  const [vpnOpen, setVpnOpen] = useState(false)
  const [discountOpen, setDiscountOpen] = useState(false)
  const [boosterPickerOpen, setBoosterPickerOpen] = useState(false)
  // Optional preferred booster (exclusive for a short time after payment).
  const [boosters, setBoosters] = useState<{ id: string; displayName: string }[]>([])
  // A booster chosen on their public profile is preselected (if they can do this order).
  const [preferredBoosterId, setPreferredBoosterId] = useState(() => {
    if (typeof window === 'undefined') return ''
    try {
      return sessionStorage.getItem(PREFERRED_BOOSTER_KEY) ?? ''
    } catch {
      return ''
    }
  })
  const [needsSignIn, setNeedsSignIn] = useState(false)
  // Guest checkout (not signed in): the email that gets the account and its password.
  const { status: authStatus, update: refreshSession } = useSession()
  const isGuest = authStatus === 'unauthenticated'
  const [guestEmail, setGuestEmail] = useState('')
  const [guestEmailTaken, setGuestEmailTaken] = useState(false)
  // The email has an account: popup asking for its password (or continue without signing in).
  const [accountPrompt, setAccountPrompt] = useState(false)
  const [accountPassword, setAccountPassword] = useState('')
  const [accountError, setAccountError] = useState<string | null>(null)
  const [accountBusy, setAccountBusy] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<OAuthProvider | null>(null)
  // Bumped to force a new live quote for an unchanged configuration (e.g. after a 409 price change).
  const [quoteNonce, setQuoteNonce] = useState(0)
  // Synchronous guard: a second click arrives before React re-renders the disabled button.
  const busyRef = useRef(false)
  const attemptRef = useRef<StoredCheckout['attempt']>(undefined)

  // Restore selections (back navigation, Stripe "back", sign-in round trip).
  // Runs after hydration on purpose: the server cannot read sessionStorage.
  useEffect(() => {
    const saved = readCheckout(game.slug, offer.serviceSlug)
    attemptRef.current = saved.attempt
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from sessionStorage after hydration */
    if (saved.mode && enabledModes.some((m) => m.id === saved.mode)) setMode(saved.mode)
    if (saved.extras) setExtrasByMode(saved.extras)
    if (saved.championsRoles) setChampionsRolesByMode(saved.championsRoles)
    if (typeof saved.preferredBoosterId === 'string') setPreferredBoosterId(saved.preferredBoosterId)
    if (saved.couponCode) {
      setCouponCode(saved.couponCode)
      setCouponDraft(saved.couponCode)
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [game.slug, offer.serviceSlug, enabledModes])

  const remember = (patch: Partial<StoredCheckout>) => patchCheckout(game.slug, offer.serviceSlug, patch)
  const changeMode = (m: CheckoutMode) => {
    setMode(m)
    remember({ mode: m })
  }
  const toggleExtra = (id: string, on: boolean) => {
    setExtrasByMode((prev) => {
      const next = { ...prev, [mode]: { ...(prev[mode] || {}), [id]: on } }
      remember({ extras: next })
      return next
    })
    // Turning on "Champions and Roles Selection" opens its picker right away.
    const option = config?.options.find((o) => o.id === id)
    if (on && option?.configurationType === 'champions-roles') setModalOpen(true)
    if (option?.configurationType === 'otp-champion') {
      if (on) {
        // OTP Champ Only replaces Specific Champion and Role: clear and turn it off.
        clearChampionsRoles()
        setOtpModalOpen(true)
      } else setOtpChampion(undefined)
    }
    // VPN: the country popup opens right away (client PDFs 2026-11-24).
    if (id === 'vpn' && on) setVpnOpen(true)
  }
  const clearChampionsRoles = () => {
    setExtrasByMode((prev) => {
      const ids = (config?.options ?? []).filter((o) => o.configurationType === 'champions-roles').map((o) => o.id)
      const next = { ...prev, [mode]: { ...(prev[mode] || {}), ...Object.fromEntries(ids.map((x) => [x, false])) } }
      remember({ extras: next })
      return next
    })
    setChampionsRolesByMode((prev) => {
      const next = { ...prev, [mode]: { ...prev[mode], roles: [], champions: [] } }
      remember({ championsRoles: next })
      return next
    })
  }
  // Cancel without a saved country: VPN goes back off.
  const cancelVpn = () => {
    setVpnOpen(false)
    if (!isVpnCountry(championsRolesByMode[mode].vpnCountry)) {
      setExtrasByMode((prev) => {
        const next = { ...prev, [mode]: { ...(prev[mode] || {}), vpn: false } }
        remember({ extras: next })
        return next
      })
    }
  }
  const setVpnCountry = (country: string) => {
    setChampionsRolesByMode((prev) => {
      const next = { ...prev, [mode]: { ...prev[mode], vpnCountry: country } }
      remember({ championsRoles: next })
      return next
    })
  }
  const setOtpChampion = (champion: string | undefined) => {
    setChampionsRolesByMode((prev) => {
      const next = { ...prev, [mode]: { ...prev[mode], otpChampion: champion } }
      remember({ championsRoles: next })
      return next
    })
  }

  // Badges come from the real configured price; an extra with no price is
  // hidden (the server would refuse it). Without a price list (unpriced
  // service) nothing is purchasable anyway, so the catalog badges are kept.
  const priceTags = offer.priceTags as { options: Record<string, string>; modes: Record<string, string> } | null | undefined
  const visibleOptions = (config ? getCheckoutOptionsForMode(config, mode) : [])
    .filter((o) => !priceTags || o.id in priceTags.options)
    .map((o) => (priceTags ? { ...o, badge: priceTags.options[o.id] } : o))
    // Shown texts in the visitor's language (the id is what is sent).
    .map((o) => ({ ...o, label: ct(o.label), description: o.description && ct(o.description), descriptionDuo: o.descriptionDuo && ct(o.descriptionDuo) }))

  const summaryLines = useMemo(() => {
    const lines: { key: string; label: string; value: string; iconSrc?: string }[] = []
    for (const field of offer.fields || []) {
      const raw = values[field.key]
      if (raw === null || raw === undefined || raw === '' || (Array.isArray(raw) && raw.length === 0)) continue
      if (field.type === 'rank-picker') {
        const sel = raw as { tierId: string; divisionId: string | null }
        const sys = field.rankSystemId ? rankSystems.find((s) => s.id === field.rankSystemId) : undefined
        const tier = sys && sel ? getTier(sys.id, sel.tierId) : undefined
        lines.push({ key: field.key, label: field.label, value: sys ? rankLabel(ct, sys.id, sel) : `${sel.tierId}`, iconSrc: tier?.iconSrc })
      } else if (field.type === 'select' || field.type === 'multi-select') {
        const opts: { label: string; value: string }[] = field.options ?? []
        const label = (v: unknown) => opts.find((o) => o.value === v)?.label ?? String(v)
        lines.push({ key: field.key, label: field.label, value: Array.isArray(raw) ? raw.map(label).join(', ') : label(raw) })
      } else if (field.type === 'checkbox') {
        lines.push({ key: field.key, label: field.label, value: raw ? t('yes') : t('no') })
      } else {
        lines.push({ key: field.key, label: field.label, value: String(raw) })
      }
    }
    return lines
  }, [values, offer, rankSystems, ct, t])

  // Server-computed eligibility from the page (catalog + Stripe mode + price).
  // Without it, fall back to the strictest (live) form of the pure rule.
  const canOrder: boolean = offer.purchase ? offer.purchase.orderable === true : evaluateOrderEligibility(offer, config).ok
  const testMode = canOrder && offer.purchase?.testMode === true

  const missing: string[] = (offer.fields || [])
    .filter((f: { required?: boolean; key: string }) => f.required)
    .filter((f: { key: string }) => {
      const v = values[f.key]
      return v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0)
    })
    .map((f: { label: string }) => f.label)

  const selectedOptions = Object.entries(extrasByMode[mode] || {})
    .filter(([id, on]) => on && visibleOptions.some((o) => o.id === id && o.enabled !== false))
    .map(([id]) => id)
    .sort()
  const payload = {
    gameSlug: game.slug,
    serviceSlug: offer.serviceSlug,
    configuration: values,
    selectedMode: enabledModes.length > 0 ? mode : undefined,
    selectedOptions,
    championsRoles: (() => {
      // The OTP champion is only sent while "OTP Champ Only" is selected.
      const { otpChampion, vpnCountry, ...rest } = championsRolesByMode[mode]
      return {
        ...rest,
        ...(selectedOptions.includes('otp-champion') && otpChampion ? { otpChampion } : {}),
        // The VPN country is sent only with the VPN extra (default: the server's country).
        ...(selectedOptions.includes('vpn') && isVpnCountry(vpnCountry) ? { vpnCountry } : {}),
      }
    })(),
    ...(couponCode ? { couponCode } : {}),
    ...(useCashback ? { useCashback: true } : {}),
    currency,
  }
  const payloadJson = JSON.stringify(payload)
  const ready = canOrder && missing.length === 0
  const vpnMissing = selectedOptions.includes('vpn') && !isVpnCountry(championsRolesByMode[mode].vpnCountry)
  const blockers = vpnMissing ? [...missing, t('vpnCountry')] : missing

  // Live quote: refresh (debounced) whenever the complete configuration changes.
  useEffect(() => {
    if (!ready) return
    const ctrl = new AbortController()
    const timer = setTimeout(() => {
      requestQuote(payloadJson, t('priceError'), ctrl.signal)
        .then((r) => {
          setQuoteResult({ ...r, payloadJson } as QuoteResult)
          // A code the server refused is shown with its reason and not sent
          // again, so the order goes ahead at the normal price.
          const c = r.kind === 'ok' ? r.quote.coupon : null
          if (c && !c.applied) {
            setCouponCode(null)
            patchCheckout(game.slug, offer.serviceSlug, { couponCode: null })
            setLastCouponError(`${c.code}: ${c.reason ?? t('notValid')}`)
          }
        })
        .catch((e) => {
          if ((e as Error)?.name !== 'AbortError') setQuoteResult({ payloadJson, kind: 'error', error: t('priceErrorNetwork') })
        })
    }, QUOTE_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [payloadJson, ready, quoteNonce, t, game.slug, offer.serviceSlug])

  // Boosters the customer may choose for this exact configuration.
  const boosterKey = JSON.stringify({ gameSlug: game.slug, serviceSlug: offer.serviceSlug, configuration: values })
  useEffect(() => {
    if (!ready) return
    const ctrl = new AbortController()
    const timer = setTimeout(() => {
      fetch('/api/checkout/preferred-boosters', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: boosterKey, signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : { boosters: [] }))
        .then((d: { boosters?: { id: string; displayName: string }[] }) => setBoosters(d.boosters ?? []))
        .catch(() => {})
    }, QUOTE_DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [boosterKey, ready])
  const chosenBooster = boosters.some((b) => b.id === preferredBoosterId) ? preferredBoosterId : ''

  const current = quoteResult?.payloadJson === payloadJson ? quoteResult : null
  const quote = current?.kind === 'ok' ? current.quote : null

  const quoteLoading = ready && !current
  const signInRequired = needsSignIn || current?.kind === 'signin'

  const fail = (message: string) => {
    setErrorMsg(message)
    setPhase('idle')
    busyRef.current = false
  }

  async function createOrder(attempt: NonNullable<StoredCheckout['attempt']>, expected: ServerQuote) {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.key },
      body: JSON.stringify({
        ...payload,
        ...(chosenBooster ? { preferredBoosterId: chosenBooster } : {}),
        expectedTotal: { amount: expected.totalAmount, currency: expected.currency },
      }),
    })
    const data = await res.json().catch(() => ({}))
    return { res, data }
  }

  async function createGuestOrder(attempt: NonNullable<StoredCheckout['attempt']>, expected: ServerQuote, attachToExisting = false) {
    const res = await fetch('/api/orders/guest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.key },
      body: JSON.stringify({
        email: guestEmail.trim(),
        ...(attachToExisting ? { attachToExisting: true } : {}),
        order: {
          ...payload,
          ...(chosenBooster ? { preferredBoosterId: chosenBooster } : {}),
          expectedTotal: { amount: expected.totalAmount, currency: expected.currency },
        },
      }),
    })
    const data = await res.json().catch(() => ({}))
    return { res, data }
  }

  /**
   * asAccount: just signed in from the popup (the session hook may not have caught up yet).
   * attachToExisting: "continue without signing in" on an email that has an account.
   */
  async function continueToPayment(opts: { asAccount?: boolean; attachToExisting?: boolean } = {}) {
    const guest = isGuest && !opts.asAccount
    if (busyRef.current) return
    busyRef.current = true
    setErrorMsg(null)

    // 1. Validate.
    if (!canOrder) return fail(offer.purchase?.reason === 'unpriced' ? t('unpriced') : t('notPurchasable'))
    if (blockers.length) return fail(t('complete', { fields: blockers.join(', ') }))
    if (guest && !GUEST_EMAIL_PATTERN.test(guestEmail.trim())) return fail(t('guestEmailInvalid'))

    try {
      // 2. Quote for exactly this configuration (fresh, or refreshed now).
      let q = quote
      if (!q) {
        setPhase('quoting')
        const r = await requestQuote(payloadJson, t('priceError'))
        setQuoteResult({ ...r, payloadJson } as QuoteResult)
        if (r.kind === 'signin') {
          setNeedsSignIn(true)
          return fail(t('signInToPay'))
        }
        if (r.kind === 'error') return fail(r.error)
        q = r.quote
      }

      // 3. Create (or replay) the order. The key is bound to request + shown total.
      setPhase('creating')
      const attemptBody = JSON.stringify({ payloadJson, total: q.totalAmount, currency: q.currency, ...(guest ? { guest: guestEmail.trim().toLowerCase() } : {}) })
      let attempt = attemptRef.current
      if (!attempt || attempt.payloadJson !== attemptBody) attempt = { key: newIdempotencyKey(), payloadJson: attemptBody }
      attemptRef.current = attempt
      remember({ attempt })

      if (guest) {
        // 3+4 in one call: guest account for this email, order, Stripe session.
        let { res, data } = await createGuestOrder(attempt, q, opts.attachToExisting === true)
        if (res.status === 409 && data.code === 'STALE_ATTEMPT') {
          attempt = { key: newIdempotencyKey(), payloadJson: attemptBody }
          attemptRef.current = attempt
          remember({ attempt })
          ;({ res, data } = await createGuestOrder(attempt, q, opts.attachToExisting === true))
        }
        if (res.status === 409 && data.code === 'EMAIL_HAS_ACCOUNT') {
          setGuestEmailTaken(true)
          setAccountPassword('')
          setAccountError(null)
          setAccountPrompt(true)
          return fail(t('guestEmailTaken'))
        }
        if (res.status === 409 && data.code === 'EMAIL_NOT_ALLOWED') return fail(t('guestEmailNotAllowed'))
        if (res.status === 409) {
          setQuoteResult(null)
          setQuoteNonce((n) => n + 1)
          attemptRef.current = undefined
          remember({ attempt: undefined })
          return fail(data.error || t('priceChanged'))
        }
        if (res.status === 400 && data.code === 'INVALID_EMAIL') return fail(t('guestEmailInvalid'))
        if (!res.ok || !data.url) return fail(data.error || t('orderFailed'))
        if (data.order?.id) {
          attemptRef.current = { ...attempt, orderId: data.order.id }
          remember({ attempt: attemptRef.current })
          onOrderCreated?.(data.order)
        }
        setPhase('redirecting')
        redirectToStripeCheckout(data.url)
        return
      }

      let { res, data } = await createOrder(attempt, q)
      // A replayed order that is no longer payable (already paid / cancelled): start a new one.
      if (res.ok && (data.order?.paid || (data.order?.status && data.order.status !== 'AWAITING_PAYMENT'))) {
        attempt = { key: newIdempotencyKey(), payloadJson: attemptBody }
        attemptRef.current = attempt
        remember({ attempt })
        ;({ res, data } = await createOrder(attempt, q))
      }
      if (res.status === 401) {
        setNeedsSignIn(true)
        return fail(t('signInToPay'))
      }
      if (res.status === 409) {
        // Price changed since it was shown: show the new price, never charge the old one.
        setQuoteResult(null)
        setQuoteNonce((n) => n + 1)
        attemptRef.current = undefined
        remember({ attempt: undefined })
        return fail(data.error || t('priceChanged'))
      }
      if (!res.ok || !data.order?.id) return fail(data.error || t('orderFailed'))
      const orderId: string = data.order.id
      attempt = { ...attempt, orderId }
      attemptRef.current = attempt
      remember({ attempt })
      onOrderCreated?.(data.order)

      // 4. Stripe Checkout Session.
      setPhase('paying')
      const co = await fetch(`/api/orders/${orderId}/checkout`, { method: 'POST' })
      const coData = await co.json().catch(() => ({}))
      if (!co.ok || !coData.url) {
        return fail(
          `${coData.error || t('paymentFailed')} ${t('paymentRetry')}`,
        )
      }

      // 5. Redirect to Stripe (step 4). The button stays disabled.
      setPhase('redirecting')
      redirectToStripeCheckout(coData.url)
    } catch {
      fail(t('network'))
    }
  }

  async function signInFromPrompt() {
    if (accountBusy) return
    setAccountBusy(true)
    setAccountError(null)
    try {
      const r = await signIn('credentials', { email: guestEmail.trim(), password: accountPassword, redirect: false })
      if (!r || r.error || !r.ok) {
        setAccountError(r?.error === 'RATE_LIMITED' ? t('accountTooMany') : t('accountWrongPassword'))
        return
      }
      await refreshSession().catch(() => null)
      setAccountPrompt(false)
      setGuestEmailTaken(false)
      setAccountPassword('')
      attemptRef.current = undefined
      void continueToPayment({ asAccount: true })
    } catch {
      setAccountError(t('accountWrongPassword'))
    } finally {
      setAccountBusy(false)
    }
  }

  const busy = phase !== 'idle'
  const buttonLabel =
    phase === 'quoting' ? t('quoting')
    : phase === 'creating' ? t('creating')
    : phase === 'paying' ? t('paying')
    : phase === 'redirecting' ? t('redirecting')
    : canOrder ? t('buyNow')
    : t('unavailable')

  // Headline: current rank -> target rank, or the quantity bought.
  const fieldOf = (key: string) => (offer.fields || []).find((x: { key: string }) => x.key === key)
  // Champion Mastery: "Jinx" -> "Level 4 -> Level 6" (client PDF 2026-11-19).
  const masteryChampion = typeof values.champion === 'string' ? championCatalog.find((c) => c.id === values.champion) : undefined
  const levels =
    typeof values.currentLevel === 'number' && typeof values.targetLevel === 'number'
      ? t('levels', { from: values.currentLevel, to: values.targetLevel })
      : null
  const fromLine = masteryChampion
    ? { key: 'champion', label: t('champion'), value: masteryChampion.name, iconSrc: masteryChampion.iconSrc }
    : summaryLines.find((l) => l.key === 'currentRank')
  const toLine =
    (levels ? { key: 'levels', label: t('mastery'), value: levels, iconSrc: undefined } : undefined) ??
    summaryLines.find((l) => l.key === 'targetRank') ??
    (() => {
      const unitField = (offer.fields || []).find((x: { type: string; key: string }) => x.type === 'number' && values[x.key] != null && values[x.key] !== '')
      if (!unitField) return undefined
      const plural = (fieldOf(unitField.key) as { unit?: string } | undefined)?.unit ?? ''
      // "1 win", "3 wins" (also "1 victoire", "3 victoires")
      const unit = Number(values[unitField.key]) === 1 && plural.endsWith('s') ? plural.slice(0, -1) : plural
      return { key: unitField.key, label: unitField.label, value: `${values[unitField.key]} ${unit}`.trim(), iconSrc: undefined }
    })()

  const priceLabelFor = (o: CheckoutOption): string | undefined => {
    // Percentage extras show their percentage (client PDFs 2026-11-24); fixed
    // amounts show the amount in the chosen currency.
    if (o.badge === 'Free' || (o.badge && /%$/.test(o.badge))) return o.badge
    const amount = quote?.optionAmounts?.[o.id]
    if (amount !== undefined && quote) return amount === 0 ? 'Free' : `+${formatMoney(amount, quote.currency)}`
    return o.badge === 'Free' ? 'Free' : quoteLoading ? undefined : o.badge
  }
  const mainOptions = visibleOptions.filter((o) => o.group !== 'secondary')
  const secondaryOptions = visibleOptions.filter((o) => o.group === 'secondary')
  const modeChoices = priceTags ? enabledModes.filter((m) => m.id in priceTags.modes) : enabledModes
  const chosenName = boosters.find((b) => b.id === chosenBooster)?.displayName
  const otpOn = !!extrasByMode[mode]?.['otp-champion']
  const optionRow = (option: CheckoutOption) => [
    <CheckoutOptionRow
      key={`${game.slug}-${offer.serviceSlug}-${option.id}-${mode}`}
      option={option}
      mode={mode}
      checked={extrasByMode[mode]?.[option.id] ?? false}
      onToggle={(v) => toggleExtra(option.id, Boolean(v))}
      priceLabel={priceLabelFor(option)}
      // OTP Champ Only on: Specific Champion and Role is cleared and locked.
      disabled={option.enabled === false || busy || (otpOn && option.configurationType === 'champions-roles')}
      lockedNote={otpOn && option.configurationType === 'champions-roles' ? t('lockedByOtp') : undefined}
      championsRoles={championsRolesByMode[mode]}
      onConfigure={
        option.configurationType === 'champions-roles'
          ? otpOn
            ? undefined
            : () => setModalOpen(true)
          : option.configurationType === 'otp-champion'
            ? () => setOtpModalOpen(true)
            : option.id === 'vpn'
              ? () => setVpnOpen(true)
              : undefined
      }
    />,
  ]

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111319]">
      <div className="flex items-center gap-2 px-4 pt-4">
        <ShoppingCart className="size-4 text-orange-400" aria-hidden />
        <h2 className="text-base font-semibold text-white">{t('orderSummary')}</h2>
      </div>

      <div className="space-y-3 p-4">
        {fromLine || toLine ? (
          <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
            {fromLine?.iconSrc ? <Image src={fromLine.iconSrc} alt="" width={36} height={36} className="size-9 object-contain" /> : null}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{fromLine?.value ?? offer.title}</p>
              <p className="text-[11px] text-zinc-500">{fromLine ? fromLine.label : game.name}</p>
            </div>
            {toLine ? (
              <>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-white/[0.06] text-zinc-300">
                  <ArrowRight className="size-3.5" aria-hidden />
                </span>
                <div className="flex min-w-0 items-center gap-2 text-end">
                  {toLine.iconSrc ? <Image src={toLine.iconSrc} alt="" width={36} height={36} className="size-9 object-contain" /> : null}
                  <p className="truncate text-sm font-bold text-white">{toLine.value}</p>
                </div>
              </>
            ) : null}
          </div>
        ) : null}

        {modeChoices.length > 1 ? (
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-black/20 p-1" role="radiogroup" aria-label={t('sessionType')}>
            {modeChoices.map((m) => {
              const active = m.id === mode
              const Icon = m.id === 'duo' ? Users : User
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => changeMode(m.id as CheckoutMode)}
                  disabled={busy}
                  className={
                    'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors sm:text-[13px] ' +
                    (active ? 'bg-orange-500 text-white shadow' : 'text-zinc-400 hover:text-white')
                  }
                >
                  <Icon className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{ct(m.label)}</span>
                </button>
              )
            })}
          </div>
        ) : null}

        {visibleOptions.length > 0 ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.02] px-3 py-1">
            {mainOptions.map(optionRow)}
            {mainOptions.length > 0 && secondaryOptions.length > 0 ? <div className="my-1 border-t border-white/10" /> : null}
            {secondaryOptions.map(optionRow)}
          </div>
        ) : null}

        {!signInRequired ? (
          <div className="rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2.5">
            <div className="flex items-center gap-3">
              <span className="grid size-8 place-items-center rounded-full bg-orange-500/15 text-orange-300">
                <UserRound className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-zinc-500">{t('handledBy')}</p>
                <p className="truncate text-sm font-semibold text-white">{chosenName ?? t('anyone')}</p>
              </div>
              {boosters.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setBoosterPickerOpen((v) => !v)}
                  aria-expanded={boosterPickerOpen}
                  className="text-xs font-semibold text-orange-300 hover:text-orange-200"
                >
                  {t('change')}
                </button>
              ) : null}
            </div>
            {boosterPickerOpen && boosters.length > 0 ? (
              <div className="mt-2 space-y-1 border-t border-white/10 pt-2" role="radiogroup" aria-label={t('booster')}>
                {[{ id: '', displayName: t('anyoneFastest') }, ...boosters].map((b) => (
                  <button
                    key={b.id || 'any'}
                    type="button"
                    role="radio"
                    aria-checked={chosenBooster === b.id}
                    onClick={() => {
                      setPreferredBoosterId(b.id)
                      remember({ preferredBoosterId: b.id })
                      setBoosterPickerOpen(false)
                    }}
                    className={
                      'block w-full rounded-md px-2 py-1.5 text-left text-sm ' +
                      (chosenBooster === b.id ? 'bg-orange-500/15 text-white' : 'text-zinc-300 hover:bg-white/5')
                    }
                  >
                    {b.displayName}
                  </button>
                ))}
                <p className="px-2 text-[11px] text-zinc-500">{t('boosterNote')}</p>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="border-t border-white/10 pt-3" aria-live="polite">
          {quote?.cashback && quote.cashback.available > 0 ? (
            <label className="mb-2 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-2">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-emerald-200">{t('cashbackUse')}</span>
                <span className="block text-[11px] text-emerald-300/70">
                  {t('cashbackAvailable', { amount: formatMoney(quote.cashback.available, quote.currency) })}
                </span>
              </span>
              <input
                type="checkbox"
                role="switch"
                checked={useCashback}
                disabled={busy}
                onChange={(e) => setUseCashback(e.target.checked)}
                className="size-4 shrink-0 accent-emerald-400"
              />
            </label>
          ) : null}
          {quote?.cashbackAmount ? (
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-emerald-300">{t('cashbackLine')}</span>
              <span className="text-emerald-300">-{formatMoney(quote.cashbackAmount, quote.currency)}</span>
            </div>
          ) : null}
          {quote?.volume && (quote.volume.next || quote.volume.bps > 0) ? (
            <div className="mb-2 rounded-lg border border-orange-400/20 bg-orange-400/[0.06] px-3 py-2">
              <p className="text-xs font-medium text-orange-200">
                {quote.volume.next
                  ? t('volumeNext', { amount: formatMoney(quote.volume.next.remaining, quote.currency), percent: quote.volume.next.bps / 100 })
                  : t('volumeTop', { percent: quote.volume.bps / 100 })}
              </p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10" aria-hidden>
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-300 transition-[width] duration-500"
                  style={{
                    width: `${quote.volume.next ? Math.min(100, Math.max(4, Math.round((((quote.subtotalAmount ?? 0)) / quote.volume.next.minAmount) * 100))) : 100}%`,
                  }}
                />
              </div>
            </div>
          ) : null}
          {quote?.discountAmount && quote.volume?.applied ? (
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-emerald-300">{t('volumeLine', { percent: quote.volume.bps / 100 })}</span>
              <span className="text-emerald-300">-{formatMoney(quote.discountAmount, quote.currency)}</span>
            </div>
          ) : null}
          {quote?.discountAmount && quote.coupon?.applied ? (
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-emerald-300">{t('discount', { code: quote.coupon.code })}</span>
              <span className="text-emerald-300">-{formatMoney(quote.discountAmount, quote.currency)}</span>
            </div>
          ) : null}
          <p className="text-[11px] text-zinc-500">{t('totalPrice')}</p>
          <p className="flex flex-wrap items-baseline gap-x-2 text-3xl font-black tracking-tight text-white">
            {quoteLoading ? <Loader2 className="size-5 animate-spin self-center text-zinc-400" aria-label={t('calculatingAria')} /> : null}
            {quote && quote.subtotalAmount && quote.subtotalAmount > quote.totalAmount ? (
              <s className="text-base font-semibold text-zinc-500" aria-label={t('priceBefore')}>{formatMoney(quote.subtotalAmount, quote.currency)}</s>
            ) : null}
            {quote ? formatMoney(quote.totalAmount, quote.currency) : '—'}
          </p>
          {quote && quote.subtotalAmount && quote.subtotalAmount > quote.totalAmount ? (
            <p className="mt-0.5 text-xs font-semibold text-emerald-300">{t('youSave', { amount: formatMoney(quote.subtotalAmount - quote.totalAmount, quote.currency) })}</p>
          ) : null}
          {quote?.cashbackEarn ? (
            <p className="mt-0.5 text-[11px] text-emerald-300/80">{t('cashbackEarn', { amount: formatMoney(quote.cashbackEarn, quote.currency) })}</p>
          ) : null}
          {!quote || blockers.length || signInRequired || current?.kind === 'error' || !canOrder ? (
            <p className="mt-0.5 text-xs text-zinc-500">
              {!canOrder
                ? offer.purchase?.reason === 'unpriced'
                  ? t('unpriced')
                  : t('notPurchasable')
                : blockers.length
                  ? t('completeShort', { fields: missing.join(', ') })
                  : signInRequired
                    ? t('signInForPrice')
                    : current?.kind === 'error'
                      ? current.error
                      : t('calculating')}
            </p>
          ) : null}

          {discountOpen || couponCode ? (
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                const code = couponDraft.trim().toUpperCase()
                setLastCouponError(null)
                setCouponCode(code || null)
                remember({ couponCode: code || null })
              }}
            >
              <input
                value={couponDraft}
                onChange={(e) => setCouponDraft(e.target.value)}
                placeholder={t('discountCode')}
                maxLength={32}
                aria-label={t('discountCode')}
                autoFocus={!couponCode}
                className="min-w-0 flex-1 rounded-md border border-white/10 bg-black/30 px-3 py-1.5 text-sm uppercase text-white outline-none placeholder:normal-case placeholder:text-zinc-500 focus:border-white/30"
              />
              {couponCode && quote?.coupon?.applied ? (
                <button
                  type="button"
                  onClick={() => {
                    setCouponCode(null)
                    setCouponDraft('')
                    remember({ couponCode: null })
                  }}
                  className="rounded-md border border-white/10 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/5"
                >
                  {t('remove')}
                </button>
              ) : (
                <button type="submit" disabled={!couponDraft.trim() || busy} className="rounded-md border border-white/10 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/5 disabled:opacity-50">
                  {t('apply')}
                </button>
              )}
            </form>
          ) : (
            <button type="button" onClick={() => setDiscountOpen(true)} className="mt-1 text-xs text-zinc-400 underline underline-offset-2 hover:text-zinc-200">
              {t('haveCode')}
            </button>
          )}
          {lastCouponError ? <p role="alert" className="mt-1 text-xs text-amber-300">{lastCouponError}</p> : null}
        </div>

        {accountPrompt ? (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" role="presentation" onClick={() => !accountBusy && setAccountPrompt(false)}>
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="account-prompt-title"
              className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#111319] p-5 text-sm text-zinc-300 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 id="account-prompt-title" className="text-base font-bold text-white">
                {t('accountTitle')}
              </h2>
              <p className="mt-1 break-all text-xs text-zinc-400">{guestEmail.trim()}</p>
              <p className="mt-3 leading-relaxed">{t('accountText')}</p>
              <form
                className="mt-4 space-y-2"
                onSubmit={(e) => {
                  e.preventDefault()
                  void signInFromPrompt()
                }}
              >
                <label htmlFor="account-password" className="block text-xs font-medium text-zinc-300">
                  {t('accountPassword')}
                </label>
                <input
                  id="account-password"
                  type="password"
                  autoComplete="current-password"
                  autoFocus
                  value={accountPassword}
                  onChange={(e) => {
                    setAccountPassword(e.target.value)
                    setAccountError(null)
                  }}
                  disabled={accountBusy}
                  className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none focus:border-white/30"
                />
                {accountError ? (
                  <p role="alert" className="text-xs text-amber-300">
                    {accountError}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={accountBusy || !accountPassword}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 font-bold text-white hover:bg-orange-400 disabled:opacity-50"
                >
                  {accountBusy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Lock className="size-4" aria-hidden />}
                  {t('accountSignInPay')}
                </button>
              </form>
              <button
                type="button"
                disabled={accountBusy}
                onClick={() => {
                  setAccountPrompt(false)
                  void continueToPayment({ attachToExisting: true })
                }}
                className="mt-2 w-full rounded-xl border border-white/15 px-4 py-2.5 font-semibold text-zinc-100 hover:bg-white/5 disabled:opacity-50"
              >
                {t('accountContinue')}
              </button>
              <p className="mt-2 text-[11px] leading-snug text-zinc-500">{t('accountContinueHint')}</p>
              <div className="mt-3 flex justify-between text-xs">
                <Link href="/forgot-password" className="text-zinc-400 underline underline-offset-2 hover:text-zinc-200">
                  {t('accountForgot')}
                </Link>
                <button type="button" onClick={() => setAccountPrompt(false)} disabled={accountBusy} className="text-zinc-400 hover:text-zinc-200">
                  {t('accountCancel')}
                </button>
              </div>
            </div>
          </div>
        ) : null}
        {isGuest && !signInRequired ? (
          <div className="mb-3 space-y-1.5">
            <label htmlFor="guest-email" className="block text-xs font-medium text-zinc-300">
              {t('guestEmailLabel')}
            </label>
            <input
              id="guest-email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={guestEmail}
              onChange={(e) => {
                setGuestEmail(e.target.value)
                setGuestEmailTaken(false)
              }}
              placeholder="you@example.com"
              maxLength={254}
              disabled={busy}
              className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-white/30"
            />
            {guestEmailTaken ? (
              <p role="alert" className="text-xs text-amber-300">
                {t('guestEmailTaken')}{' '}
                <button type="button" onClick={() => setAccountPrompt(true)} className="font-semibold underline underline-offset-2">
                  {t('accountOpen')}
                </button>
              </p>
            ) : (
              <p className="text-[11px] leading-snug text-zinc-500">{t('guestEmailHint')}</p>
            )}
            <p className="text-[11px] text-zinc-400">
              {t('guestHaveAccount')}{' '}
              <Link href={loginHref()} className="font-semibold text-zinc-200 underline underline-offset-2 hover:text-white">
                {t('guestSignIn')}
              </Link>
            </p>
            <div className="pt-1.5">
              <p className="mb-1.5 text-[11px] text-zinc-500">{t('guestOrSignInWith')}</p>
              {/* Signing in brings the visitor back to this page; the configuration is kept in sessionStorage. */}
              <OAuthButtons
                compact
                busy={busy || oauthLoading !== null}
                loading={oauthLoading}
                callbackUrl={typeof window === 'undefined' ? undefined : window.location.pathname + window.location.search}
                onStart={(p) => setOauthLoading(p)}
                onError={(m) => {
                  setOauthLoading(null)
                  setErrorMsg(m)
                }}
              />
            </div>
          </div>
        ) : null}
        {signInRequired ? (
          <Link
            href={loginHref()}
            className="block w-full rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-bold text-white hover:bg-orange-400"
          >
            {t('signInContinue')}
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => void continueToPayment()}
            // A quote error does not disable the button: clicking re-requests the quote.
            disabled={busy || !canOrder || blockers.length > 0}
            aria-busy={busy}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Lock className="size-4" aria-hidden />}
            {busy ? buttonLabel : canOrder ? t('buyNow') : t('unavailable')}
          </button>
        )}
        {errorMsg ? (
          <p role="alert" className="text-center text-xs text-rose-400">
            {errorMsg}
          </p>
        ) : null}
        {testMode ? <p className="text-center text-xs text-amber-400">{t('testMode')}</p> : null}
        <p className="text-center text-[11px] text-zinc-500">{t('secure')}</p>
      </div>

      <ChampionsRolesModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialValue={championsRolesByMode[mode]}
        onConfirm={(cfg) => {
          setChampionsRolesByMode((prev) => {
            // Keep the OTP champion and the VPN country.
            const next = { ...prev, [mode]: { ...prev[mode], ...cfg } }
            remember({ championsRoles: next })
            return next
          })
          setModalOpen(false)
        }}
      />
      <ChampionsRolesModal
        single
        open={otpModalOpen}
        onClose={() => setOtpModalOpen(false)}
        initialValue={{ roles: [], champions: championsRolesByMode[mode].otpChampion ? [championsRolesByMode[mode].otpChampion as string] : [] }}
        onConfirm={(cfg) => {
          setOtpChampion(cfg.champions[0])
          setOtpModalOpen(false)
        }}
      />
      <VpnCountryDialog
        open={vpnOpen}
        value={championsRolesByMode[mode].vpnCountry}
        onCancel={cancelVpn}
        onSave={(code) => {
          setVpnCountry(code)
          setVpnOpen(false)
        }}
      />
    </div>
  )
}
