// Server-only module.
/**
 * Guest checkout (2026-12-10).
 *
 * A visitor who is not signed in can buy with just an email address:
 *  1. POST /api/orders/guest finds or creates a "guest account" for that
 *     email and starts the normal checkout for it.
 *  2. When Stripe confirms the payment, the outbox (EMAIL_GUEST_ACCOUNT)
 *     gives the account a random password and emails it, so the customer can
 *     sign in to follow the order and use the dashboard.
 *
 * A guest account is a CUSTOMER with no password and no Google / Discord
 * sign-in. Once its password is sent it is an ordinary account.
 *
 * Email that already has a customer account (decision 2026-12-11): the
 * checkout first answers EMAIL_HAS_ACCOUNT and asks for that account's
 * password (signing in). The visitor may instead continue without signing
 * in (attachToExisting): the order is added to that account, and once it is
 * paid the account owner gets an email asking them to sign in and check it
 * (order event GUEST_CHECKOUT_EXISTING_ACCOUNT). Booster and admin emails are
 * never usable here. The password is never stored in clear: it only exists in
 * the email; the database keeps the bcrypt hash.
 */
import { randomInt } from "crypto";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { appUrl, emailConfigured, sendEmail } from "@/lib/email/send";
import { logger } from "@/lib/logger";

export const guestEmailSchema = z.string().trim().toLowerCase().email().max(254);

/** Order event marking a guest checkout placed on an existing account. */
export const EXISTING_ACCOUNT_EVENT = "GUEST_CHECKOUT_EXISTING_ACCOUNT";

export class GuestCheckoutError extends Error {
  constructor(message: string, public readonly status: number, public readonly code: "EMAIL_HAS_ACCOUNT" | "EMAIL_NOT_ALLOWED" | "INVALID_EMAIL") {
    super(message);
    this.name = "GuestCheckoutError";
  }
}

type UserLike = { passwordHash: string | null; deletedAt: Date | null; role: string | null; _count: { accounts: number } };

/** No password, no Google / Discord sign-in, a live customer: still a guest account. */
export function isGuestAccount(u: UserLike): boolean {
  return !u.passwordHash && u._count.accounts === 0 && !u.deletedAt && (u.role ?? "CUSTOMER") === "CUSTOMER";
}

const guestSelect = { id: true, passwordHash: true, deletedAt: true, role: true, _count: { select: { accounts: true } } } as const;

/**
 * The account that receives a guest order for this email: its guest account
 * (created if new), or, with attachToExisting, the customer account that
 * already uses it. Throws EMAIL_HAS_ACCOUNT so the checkout can ask for the
 * password first, and EMAIL_NOT_ALLOWED for booster / admin / deleted accounts.
 */
export async function resolveGuestCustomer(
  rawEmail: string,
  opts: { attachToExisting?: boolean } = {}
): Promise<{ userId: string; existingAccount: boolean }> {
  const parsed = guestEmailSchema.safeParse(rawEmail);
  if (!parsed.success) throw new GuestCheckoutError("Please enter a valid email address.", 400, "INVALID_EMAIL");
  const email = parsed.data;

  for (let attempt = 0; attempt < 2; attempt++) {
    const existing = await prisma.user.findUnique({ where: { email }, select: guestSelect });
    if (existing) {
      if (isGuestAccount(existing)) return { userId: existing.id, existingAccount: false };
      if (existing.deletedAt || (existing.role ?? "CUSTOMER") !== "CUSTOMER") {
        throw new GuestCheckoutError("This email cannot be used for orders. Please use another email.", 409, "EMAIL_NOT_ALLOWED");
      }
      if (opts.attachToExisting) return { userId: existing.id, existingAccount: true };
      throw new GuestCheckoutError("This email already has an account. Sign in to continue.", 409, "EMAIL_HAS_ACCOUNT");
    }
    try {
      const user = await prisma.user.create({
        data: { email, role: "CUSTOMER", customerProfile: { create: {} } },
        select: { id: true },
      });
      return { userId: user.id, existingAccount: false };
    } catch (e) {
      // Two requests for the same new email: the other one created it, read it again.
      if ((e as { code?: string } | null)?.code !== "P2002") throw e;
    }
  }
  throw new GuestCheckoutError("This email already has an account. Sign in to continue.", 409, "EMAIL_HAS_ACCOUNT");
}

/** "a•••@gmail.com", so the success page can say where the password went. */
export function maskEmail(email: string): string {
  const [name, domain] = email.split("@");
  if (!domain) return "•••";
  return `${name.slice(0, 1)}•••@${domain}`;
}

// No 0/O, 1/l/I: easy to read and type from an email.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

/** 14 random characters (~80 bits). */
export function generatePassword(length = 14): string {
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

export function guestAccountEmail(to: string, password: string, orderId: string) {
  const loginUrl = `${appUrl()}/login?callbackUrl=${encodeURIComponent(`/dashboard/${orderId}`)}`;
  return {
    to,
    subject: "Your LegendsBoost account",
    text: [
      "Thank you for your order! We created a LegendsBoost account for you, so you can follow your order, chat with your booster and find all your orders in one place.",
      `Email: ${to}\nPassword: ${password}`,
      "Sign in with these details. You can change your password at any time from your profile. Keep this email private: anyone with this password can open your account.",
    ].join("\n\n"),
    action: { label: "Sign in and see my order", url: loginUrl },
  };
}

export function existingAccountOrderEmail(to: string, orderId: string) {
  return {
    to,
    subject: "A new order was placed with your email",
    text: [
      "Someone placed and paid an order on LegendsBoost using your email address, without signing in. The order was added to your account.",
      "Sign in to check the order, follow its progress and chat with your booster.",
      "If you did not place this order, contact our support from your account.",
    ].join("\n\n"),
    action: { label: "Sign in and check the order", url: `${appUrl()}/login?callbackUrl=${encodeURIComponent(`/dashboard/${orderId}`)}` },
  };
}

/**
 * Outbox handler (EMAIL_GUEST_ACCOUNT, queued when a payment is confirmed).
 *  - Guest account: set a password and email it. Throws when the email
 *    provider refused, so the outbox retries with a new password.
 *  - Existing account the order was added to without signing in: email the
 *    owner to sign in and check it.
 *  - Any other order: nothing.
 */
export async function sendGuestAccountEmail(userId: string, orderId: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { ...guestSelect, email: true } });
  if (!user) return;
  if (!isGuestAccount(user)) {
    if (user.deletedAt) return;
    const placedAsGuest = await prisma.orderEvent.findFirst({ where: { orderId, type: EXISTING_ACCOUNT_EVENT, order: { userId } }, select: { id: true } });
    if (!placedAsGuest) return;
    const { sent } = await sendEmail(existingAccountOrderEmail(user.email, orderId));
    if (!sent && emailConfigured()) throw new Error("Existing account order email not accepted");
    return;
  }

  const password = generatePassword();
  const passwordHash = await hashPassword(password);
  // Only if still passwordless: two dispatchers never both send.
  const set = await prisma.user.updateMany({ where: { id: userId, passwordHash: null }, data: { passwordHash } });
  if (set.count !== 1) return;

  const { sent } = await sendEmail(guestAccountEmail(user.email, password, orderId));
  if (sent) return;

  // Not delivered: undo, so a retry sends a fresh password instead of leaving
  // the customer with one they never received.
  await prisma.user.updateMany({ where: { id: userId, passwordHash }, data: { passwordHash: null } });
  if (emailConfigured()) throw new Error("Guest account email not accepted");
  logger.warn("Guest account email not sent: email is not configured", { userId });
}
