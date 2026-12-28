'use client'

import { CreditCard } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { GoogleGlyph } from './GoogleGlyph'

export type PaymentMethod = 'card' | 'apple' | 'google'

const APPLE =
  'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701'

/**
 * Only methods Stripe Checkout really takes for this shop. The payment itself
 * is finished on Stripe's page, which cannot be told a preferred wallet: the
 * choice here tells the customer what to pick there, it is not sent anywhere.
 */
export function PaymentMethods({ value, onChange, disabled }: { value: PaymentMethod; onChange: (m: PaymentMethod) => void; disabled?: boolean }) {
  const t = useTranslations('Checkout')
  const methods = [
    { id: 'card' as const, name: t('payCard'), hint: t('payCardHint'), icon: <CreditCard aria-hidden /> },
    { id: 'apple' as const, name: 'Apple Pay', hint: t('payWalletHint', { method: 'Apple Pay' }), icon: <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={APPLE} /></svg> },
    { id: 'google' as const, name: 'Google Pay', hint: t('payWalletHint', { method: 'Google Pay' }), icon: <GoogleGlyph /> },
  ]
  return (
    <fieldset className="sd-methods" disabled={disabled}>
      <legend className="sr-only">{t('stepMethod')}</legend>
      {methods.map((m) => (
        <label key={m.id}>
          <span className="sd-method-icon">{m.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block">{m.name}</span>
            {value === m.id ? <span className="sd-cap block">{m.hint}</span> : null}
          </span>
          <input type="radio" name="payment-method" value={m.id} checked={value === m.id} onChange={() => onChange(m.id)} />
        </label>
      ))}
    </fieldset>
  )
}
