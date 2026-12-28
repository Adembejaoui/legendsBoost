'use client'

/**
 * The two steps before payment (2026-12-28), on one address:
 *   1. configure the order (the service page itself);
 *   2. checkout: review, billing details, payment method (#checkout).
 * The hash keeps the page address, its metadata and the browser's Back button
 * working. Step 2 is only shown for a complete configuration: CheckoutPanel
 * decides, and tells the progress bar through setCheckoutShown.
 */
import { useSyncExternalStore } from 'react'

export const CHECKOUT_HASH = '#checkout'
const CHANGED = 'lb:checkout-step'

function subscribe(onChange: () => void) {
  const events = ['popstate', 'hashchange', CHANGED]
  events.forEach((e) => window.addEventListener(e, onChange))
  return () => events.forEach((e) => window.removeEventListener(e, onChange))
}

const pagePath = () => window.location.pathname + window.location.search
const changed = () => window.dispatchEvent(new Event(CHANGED))

/** The address asks for step 2. */
export function useCheckoutRequested(): boolean {
  return useSyncExternalStore(subscribe, () => window.location.hash === CHECKOUT_HASH, () => false)
}

export function openCheckout() {
  window.history.pushState(null, '', pagePath() + CHECKOUT_HASH)
  changed()
}

export function closeCheckout() {
  window.history.replaceState(null, '', pagePath())
  changed()
}

let shown = false
/** Step 2 is on screen (set by CheckoutPanel, read by the progress bar). */
export function setCheckoutShown(value: boolean) {
  if (shown === value) return
  shown = value
  changed()
}
export function useCheckoutShown(): boolean {
  return useSyncExternalStore(subscribe, () => shown, () => false)
}
