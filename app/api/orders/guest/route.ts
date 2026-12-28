import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSessionUser } from '@/lib/auth/guards'
import { orderRequestSchema } from '@/lib/pricing/order-input'
import { createOrderForCustomer, IDEMPOTENCY_KEY_PATTERN, OrderCreationError } from '@/lib/orders/order-creation.service'
import { toPublicOrder } from '@/lib/orders/public-order'
import { closeStaleCheckoutHolds, CheckoutError, createCheckoutForOrder } from '@/lib/payments/checkout.service'
import { billingSchema } from '@/lib/checkout/billing'
import { EXISTING_ACCOUNT_EVENT, GuestCheckoutError, guestEmailSchema, resolveGuestCustomer } from '@/lib/checkout/guest'
import prisma from '@/lib/prisma'
import { clientIp, LIMITS, sharedRateLimit } from '@/lib/security/shared-rate-limit'
import { logger } from '@/lib/logger'

const bodySchema = z.object({ email: z.string().max(320), order: z.unknown(), attachToExisting: z.boolean().optional(), billing: billingSchema.optional() }).strict()

/**
 * Guest checkout: buy without an account, with just an email
 * (lib/checkout/guest.ts). Creates the checkout hold for that email's guest
 * account and starts Stripe Checkout in one call; answers { order, url }.
 * The same rules as POST /api/orders apply (server price, strict body,
 * Idempotency-Key, optional expectedTotal). 409 { code: "EMAIL_HAS_ACCOUNT" }
 * when the email belongs to a customer account: the checkout asks for its
 * password, or the visitor resends with attachToExisting: true to add the
 * order to that account without signing in (the owner is emailed once paid).
 */
export async function POST(req: NextRequest) {
  try {
    if (await getSessionUser().catch(() => null)) {
      return NextResponse.json({ error: 'You are signed in: refresh the page to order with your account.' }, { status: 400 })
    }

    const idempotencyKey = req.headers.get('idempotency-key') ?? ''
    if (!IDEMPOTENCY_KEY_PATTERN.test(idempotencyKey)) {
      return NextResponse.json({ error: 'A valid Idempotency-Key header is required.' }, { status: 400 })
    }

    const body = bodySchema.safeParse(await req.json().catch(() => null))
    if (!body.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
    const email = guestEmailSchema.safeParse(body.data.email)
    if (!email.success) return NextResponse.json({ error: 'Please enter a valid email address.', code: 'INVALID_EMAIL' }, { status: 400 })
    const order = orderRequestSchema.safeParse(body.data.order)
    if (!order.success) return NextResponse.json({ error: order.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 })

    const [byIp, byEmail] = await Promise.all([
      sharedRateLimit('guest-order-ip', clientIp(req.headers), LIMITS.guestOrderPerIp),
      sharedRateLimit('guest-order-email', email.data, LIMITS.guestOrderPerEmail),
    ])
    if (!byIp.success || !byEmail.success) return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 })

    const { userId: customerId, existingAccount } = await resolveGuestCustomer(email.data, { attachToExisting: body.data.attachToExisting === true })
    await closeStaleCheckoutHolds(customerId).catch(() => 0)
    const { order: created, replayed } = await createOrderForCustomer(customerId, order.data, idempotencyKey)
    // Same key as an order that is already paid or closed: the client starts over with a new key.
    if (replayed && (created.status !== 'AWAITING_PAYMENT' || created.paymentVerifiedAt)) {
      return NextResponse.json({ error: 'This checkout has ended. Please try again.', code: 'STALE_ATTEMPT' }, { status: 409 })
    }
    if (existingAccount) {
      // Remembered on the order: once paid, the account owner is asked to sign in and check it.
      const marked = await prisma.orderEvent.findFirst({ where: { orderId: created.id, type: EXISTING_ACCOUNT_EVENT }, select: { id: true } })
      if (!marked) {
        await prisma.orderEvent.create({
          data: { orderId: created.id, type: EXISTING_ACCOUNT_EVENT, message: 'Placed at checkout with this account\'s email, without signing in' },
        })
      }
    }
    const pay = await createCheckoutForOrder(customerId, created.id, body.data.billing)

    return NextResponse.json({ order: toPublicOrder(created), url: pay.url }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    if (err instanceof GuestCheckoutError) return NextResponse.json({ error: err.message, code: err.code }, { status: err.status })
    if (err instanceof OrderCreationError) return NextResponse.json({ error: err.message, details: err.details }, { status: err.status })
    if (err instanceof CheckoutError) return NextResponse.json({ error: err.message }, { status: err.status })
    logger.error('Guest order failed', { error: err instanceof Error ? err.name : 'unknown' })
    return NextResponse.json({ error: 'An unexpected error occurred.' }, { status: 500 })
  }
}
