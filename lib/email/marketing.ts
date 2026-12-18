// Server-only module.
/**
 * Marketing emails (2026-12-18): an admin writes one message (news, offers)
 * and sends it to many customers at once.
 *
 *  - Only customers (role CUSTOMER, account not deleted) who did not
 *    unsubscribe (customerProfile.marketingEmails) receive it.
 *  - Sending a campaign writes one outbox row per recipient
 *    (EMAIL_MARKETING, dedupeKey "marketing:<campaignId>:<userId>"): the
 *    outbox sends them in the background, retries refused ones and never
 *    sends one twice. Progress is counted from those rows.
 *  - Every email has an unsubscribe link (signed, no sign-in needed) and the
 *    List-Unsubscribe headers, so mail apps show their own "Unsubscribe".
 *  - "{name}" in the subject or text becomes the customer's first name.
 */
import { createHmac, timingSafeEqual } from "crypto";
import { z } from "zod";
import prisma from "@/lib/prisma";
import type { Prisma } from "@/app/generated/prisma/client";
import { audit } from "@/lib/audit";
import { getGame } from "@/lib/catalog/games";
import { appUrl, emailConfigured, escapeHtml, sendEmail, type EmailMessage } from "./send";

export const MARKETING_OUTBOX_TYPE = "EMAIL_MARKETING";

export const MARKETING_AUDIENCES = {
  all: "All customers",
  ordered: "Customers who placed a paid order",
  no_orders: "Customers without a paid order",
} as const;
export type MarketingAudience = keyof typeof MARKETING_AUDIENCES;

/** At most this many recipients per campaign (a safety net against mistakes). */
export const MARKETING_MAX_RECIPIENTS = 20_000;
/** Pause after each email: Resend accepts about 2 emails a second by default. */
const SEND_PAUSE_MS = 550;

/** Orders that were paid (an unpaid checkout or a cancelled unpaid one does not count). */
const PAID_STATUSES = ["PENDING", "CLAIMED", "IN_PROGRESS", "PAUSED", "AWAITING_CONFIRMATION", "COMPLETED", "DRAFT"] as const;

export const campaignInputSchema = z
  .object({
    subject: z.string().trim().min(3, "Write a subject.").max(150),
    body: z.string().trim().min(10, "Write the message.").max(10_000),
    buttonLabel: z.string().trim().max(40).optional().or(z.literal("")),
    buttonUrl: z
      .string()
      .trim()
      .max(500)
      .refine((v) => v === "" || /^https:\/\/\S+$/i.test(v) || v.startsWith("/"), "The button link must start with https:// or /")
      .optional(),
    audience: z.enum(Object.keys(MARKETING_AUDIENCES) as [MarketingAudience, ...MarketingAudience[]]),
    /** Only customers who ordered this game (optional). */
    gameSlug: z.string().trim().max(60).optional().or(z.literal("")),
  })
  .strict()
  .refine((v) => !v.buttonLabel === !v.buttonUrl, { message: "Give the button both a label and a link, or neither.", path: ["buttonUrl"] });
export type CampaignInput = z.infer<typeof campaignInputSchema>;

export class MarketingError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
    this.name = "MarketingError";
  }
}

/** Who receives a campaign. */
/** The game filter only applies to "ordered" (customers who ordered that game). */
export function audienceWhere(audience: MarketingAudience, gameSlug?: string | null): Prisma.UserWhereInput {
  if (audience !== "ordered") gameSlug = null;
  const paid = { status: { in: [...PAID_STATUSES] }, ...(gameSlug ? { gameSlug } : {}) };
  return {
    role: "CUSTOMER",
    deletedAt: null,
    OR: [{ customerProfile: null }, { customerProfile: { marketingEmails: true } }],
    ...(audience === "ordered" ? { orders: { some: paid } } : {}),
    ...(audience === "no_orders" ? { orders: { none: { status: { in: [...PAID_STATUSES] } } } } : {}),
  };
}

export async function countAudience(audience: MarketingAudience, gameSlug?: string | null): Promise<number> {
  return prisma.user.count({ where: audienceWhere(audience, gameSlug) });
}

// ---------------------------------------------------------------------------
// Unsubscribe links

function unsubscribeSecret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("AUTH_SECRET is not set");
  return s;
}

export function unsubscribeSignature(userId: string): string {
  return createHmac("sha256", unsubscribeSecret()).update(`marketing-unsubscribe:${userId}`).digest("base64url").slice(0, 32);
}

export function verifyUnsubscribe(userId: unknown, sig: unknown): userId is string {
  if (typeof userId !== "string" || typeof sig !== "string" || !userId || userId.length > 64 || sig.length !== 32) return false;
  const a = Buffer.from(unsubscribeSignature(userId));
  const b = Buffer.from(sig);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Page where the customer confirms (link in the email). */
export function unsubscribePageUrl(userId: string): string {
  return `${appUrl()}/unsubscribe?u=${encodeURIComponent(userId)}&t=${unsubscribeSignature(userId)}`;
}

/** One-click endpoint for the List-Unsubscribe header (RFC 8058). */
export function unsubscribeApiUrl(userId: string): string {
  return `${appUrl()}/api/email/unsubscribe?u=${encodeURIComponent(userId)}&t=${unsubscribeSignature(userId)}`;
}

/** Turn marketing emails off (or back on) for a customer. */
export async function setMarketingEmails(userId: string, on: boolean): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, deletedAt: true } });
  if (!user || user.deletedAt) return false;
  await prisma.customerProfile.upsert({
    where: { userId },
    update: { marketingEmails: on },
    create: { userId, marketingEmails: on },
  });
  return true;
}

// ---------------------------------------------------------------------------
// The email

const firstName = (name: string | null | undefined) => (name ?? "").trim().split(/\s+/)[0] || "there";
const personalise = (s: string, name: string | null | undefined) => s.replace(/\{name\}/g, firstName(name));

function absoluteUrl(url: string): string {
  return url.startsWith("/") ? `${appUrl()}${url}` : url;
}

export function marketingEmail(p: {
  to: string;
  userId: string;
  name: string | null;
  subject: string;
  body: string;
  buttonLabel?: string | null;
  buttonUrl?: string | null;
}): EmailMessage {
  const unsubscribe = unsubscribePageUrl(p.userId);
  return {
    to: p.to,
    subject: personalise(p.subject, p.name),
    text: personalise(p.body, p.name),
    ...(p.buttonLabel && p.buttonUrl ? { action: { label: p.buttonLabel, url: absoluteUrl(p.buttonUrl) } } : {}),
    footerHtml: `You receive LegendsBoost news because you have an account with us. <a href="${escapeHtml(unsubscribe)}" style="color:#a1a1aa">Unsubscribe</a>`,
    footerText: `Unsubscribe: ${unsubscribe}`,
    headers: {
      "List-Unsubscribe": `<${unsubscribeApiUrl(p.userId)}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

// ---------------------------------------------------------------------------
// Campaigns

function clean(input: CampaignInput) {
  return {
    subject: input.subject,
    body: input.body,
    buttonLabel: input.buttonLabel || null,
    buttonUrl: input.buttonUrl || null,
    audience: input.audience,
    gameSlug: input.audience === "ordered" ? input.gameSlug || null : null,
  };
}

/** Send the campaign to the admin only (to check how it looks). */
export async function sendTestEmail(adminId: string, input: CampaignInput): Promise<{ sent: boolean; to: string }> {
  const admin = await prisma.user.findUnique({ where: { id: adminId }, select: { email: true, name: true } });
  if (!admin) throw new MarketingError("Account not found.", 404);
  const c = clean(input);
  const { sent } = await sendEmail(
    marketingEmail({ to: admin.email, userId: adminId, name: admin.name, subject: `[TEST] ${c.subject}`, body: c.body, buttonLabel: c.buttonLabel, buttonUrl: c.buttonUrl })
  );
  return { sent, to: admin.email };
}

/** Create the campaign and queue one email per recipient. */
export async function createCampaign(adminId: string, input: CampaignInput): Promise<{ id: string; recipientCount: number }> {
  const c = clean(input);
  if (c.gameSlug && !getGame(c.gameSlug)) throw new MarketingError("Unknown game.");
  const recipients = await prisma.user.findMany({
    where: audienceWhere(c.audience, c.gameSlug),
    select: { id: true },
    orderBy: { createdAt: "asc" },
    take: MARKETING_MAX_RECIPIENTS + 1,
  });
  if (recipients.length === 0) throw new MarketingError("No customer matches this audience.");
  if (recipients.length > MARKETING_MAX_RECIPIENTS) {
    throw new MarketingError(`More than ${MARKETING_MAX_RECIPIENTS} recipients: choose a smaller audience.`);
  }

  const campaign = await prisma.$transaction(async (tx) => {
    const row = await tx.marketingCampaign.create({
      data: {
        subject: c.subject,
        body: c.body,
        buttonLabel: c.buttonLabel,
        buttonUrl: c.buttonUrl,
        audience: c.gameSlug ? `${c.audience}:${c.gameSlug}` : c.audience,
        recipientCount: recipients.length,
        createdById: adminId,
      },
    });
    for (let i = 0; i < recipients.length; i += 1000) {
      await tx.outboxEvent.createMany({
        data: recipients.slice(i, i + 1000).map((r) => ({
          type: MARKETING_OUTBOX_TYPE,
          payload: { campaignId: row.id, userId: r.id },
          dedupeKey: `marketing:${row.id}:${r.id}`,
        })),
        skipDuplicates: true,
      });
    }
    await audit(
      { actorId: adminId, action: "marketing.campaign_sent", entityType: "marketingCampaign", entityId: row.id, metadata: { audience: row.audience, recipients: recipients.length } },
      tx
    );
    return row;
  }, { timeout: 60_000 });

  return { id: campaign.id, recipientCount: campaign.recipientCount };
}

/** Outbox handler: one email. Throws when the provider refused, so the outbox retries. */
export async function sendMarketingEmail(p: { campaignId: string; userId: string }): Promise<void> {
  const [campaign, user] = await Promise.all([
    prisma.marketingCampaign.findUnique({ where: { id: p.campaignId } }),
    prisma.user.findUnique({
      where: { id: p.userId },
      select: { email: true, name: true, deletedAt: true, customerProfile: { select: { marketingEmails: true } } },
    }),
  ]);
  // Unsubscribed or deleted since the campaign was queued: skip.
  if (!campaign || !user?.email || user.deletedAt || user.customerProfile?.marketingEmails === false) return;
  const { sent } = await sendEmail(
    marketingEmail({ to: user.email, userId: p.userId, name: user.name, subject: campaign.subject, body: campaign.body, buttonLabel: campaign.buttonLabel, buttonUrl: campaign.buttonUrl })
  );
  if (emailConfigured()) await new Promise((r) => setTimeout(r, SEND_PAUSE_MS));
  if (!sent && emailConfigured()) throw new Error("Marketing email not accepted");
}

export type CampaignProgress = { pending: number; sent: number; failed: number };

/** Recent campaigns with how many emails are sent, waiting or failed. */
export async function listCampaigns(take = 20) {
  const campaigns = await prisma.marketingCampaign.findMany({ orderBy: { createdAt: "desc" }, take });
  const progress = await Promise.all(
    campaigns.map(async (c): Promise<CampaignProgress> => {
      const rows = await prisma.outboxEvent.groupBy({
        by: ["status"],
        where: { type: MARKETING_OUTBOX_TYPE, dedupeKey: { startsWith: `marketing:${c.id}:` } },
        _count: { _all: true },
      });
      const n = (s: string) => rows.find((r) => r.status === s)?._count._all ?? 0;
      return { pending: n("PENDING"), sent: n("DONE"), failed: n("FAILED") };
    })
  );
  return campaigns.map((c, i) => ({ ...c, progress: progress[i] }));
}

export function audienceLabel(stored: string): string {
  const [audience, game] = stored.split(":");
  const base = MARKETING_AUDIENCES[audience as MarketingAudience] ?? audience;
  return game ? `${base} · ${getGame(game)?.shortName ?? game}` : base;
}
