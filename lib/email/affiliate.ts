// Server-only module.
/** Emails to affiliates, sent by the outbox (EMAIL_AFFILIATE): commission earned, payout sent, payout cancelled. */
import prisma from "@/lib/prisma";
import { formatMoney } from "@/lib/money";
import { appUrl, emailConfigured, sendEmail, type EmailMessage } from "./send";

export type AffiliateEmailPayload = { kind: "COMMISSION"; entryId: string } | { kind: "PAYOUT" | "PAYOUT_CANCELLED"; payoutId: string };

const select = { name: true, commissionEmails: true, user: { select: { email: true, deletedAt: true } } } as const;

async function build(p: AffiliateEmailPayload): Promise<EmailMessage | null> {
  if (p.kind === "COMMISSION") {
    const e = await prisma.affiliateEntry.findUnique({ where: { id: p.entryId }, include: { affiliate: { select } } });
    if (!e?.availableAt || e.affiliate.user.deletedAt || !e.affiliate.commissionEmails) return null;
    const amount = formatMoney(e.amount, e.currency);
    return {
      to: e.affiliate.user.email,
      subject: `You earned ${amount}`,
      text: `Hi ${e.affiliate.name},\n\nA customer you brought completed an order, and you earned ${amount}. It can be paid from ${e.availableAt.toISOString().slice(0, 10)}.\n\nYou can turn these emails off in your affiliate profile.`,
      action: { label: "See my commission", url: `${appUrl()}/dashboard/affiliate/commissions` },
    };
  }
  const payout = await prisma.affiliatePayout.findUnique({ where: { id: p.payoutId }, include: { affiliate: { select } } });
  if (!payout || payout.affiliate.user.deletedAt) return null;
  const cancelled = p.kind === "PAYOUT_CANCELLED";
  // Cancelled before the "sent" email went out: only the second one is true.
  if (!cancelled && payout.voidedAt) return null;
  const amount = formatMoney(payout.amount, payout.currency);
  return {
    to: payout.affiliate.user.email,
    subject: cancelled ? `Your payout of ${amount} was cancelled` : `We sent you ${amount}`,
    text: cancelled
      ? `Hi ${payout.affiliate.name},\n\nYour payout of ${amount} did not go through, so the money is back in your balance. Please check that your payment details are correct.`
      : `Hi ${payout.affiliate.name},\n\nWe sent your commission of ${amount}${payout.methodHint ? ` to ${payout.methodHint}` : ""}.\n\nReference: ${payout.externalReference}`,
    action: { label: "See my payouts", url: `${appUrl()}/dashboard/affiliate/payouts` },
  };
}

/** Outbox handler. Throws when the provider refused, so the outbox retries. */
export async function sendAffiliateEmail(p: AffiliateEmailPayload): Promise<void> {
  const message = await build(p);
  if (!message) return;
  const { sent } = await sendEmail(message);
  if (!sent && emailConfigured()) throw new Error("Affiliate email not accepted");
}
