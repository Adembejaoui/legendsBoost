'use client'

import { CheckoutSteps } from './CheckoutSteps'
import { closeCheckout, useCheckoutShown } from '@/lib/checkout/checkout-step'

/** Progress bar of a service page: "Configure", or "Checkout" while step 2 is open. */
export function ServiceSteps({ gameSlug, serviceSlug }: { gameSlug: string; serviceSlug: string }) {
  const checkout = useCheckoutShown()
  return <CheckoutSteps current={checkout ? 4 : 3} gameSlug={gameSlug} serviceSlug={serviceSlug} onConfigure={checkout ? closeCheckout : undefined} />
}
