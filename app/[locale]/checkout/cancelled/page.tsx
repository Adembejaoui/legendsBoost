import { Suspense } from 'react'
import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { languageAlternates } from '@/lib/i18n/alternates'
import { CheckoutReturn } from '@/components/payment/CheckoutReturn'

export const dynamic = 'force-dynamic'

// Private return page after Stripe: not indexed, but linked to its other languages.
export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false }, alternates: languageAlternates('/checkout/cancelled', await getLocale()) }
}

export default function CheckoutCancelledPage() {
  return (
    <Suspense fallback={<div className="p-10 text-white">Loading…</div>}>
      <CheckoutReturn variant="cancelled" />
    </Suspense>
  )
}
