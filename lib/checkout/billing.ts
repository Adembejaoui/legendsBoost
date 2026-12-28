import { z } from 'zod'
import { VPN_COUNTRIES } from '@/lib/catalog/vpn-countries'

/**
 * Billing details typed at checkout step 2. Attached to the Stripe payment
 * (metadata) only; prices never depend on them.
 */
export const billingSchema = z
  .object({ name: z.string().trim().min(2).max(120), country: z.enum(VPN_COUNTRIES) })
  .strict()
export type Billing = z.infer<typeof billingSchema>
