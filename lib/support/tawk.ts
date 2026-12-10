import { createHmac, timingSafeEqual } from "node:crypto";
import prisma from "@/lib/prisma";
import { siteUrl } from "@/lib/site/url";
import { sanitizeText } from "@/lib/security/sanitize";

/**
 * tawk.to live chat (2026-12-10, replaces the site's own chat widget).
 *
 * - The widget (components/support/TawkChat.tsx) loads tawk.to's script only
 *   after the visitor clicks "Chat with us" (or opted in on an earlier visit).
 * - Signed-in users are identified with tawk.to "secure mode": the server
 *   signs their email with TAWK_API_KEY (HMAC-SHA256), so nobody can chat
 *   under someone else's account. Agents also see the user's role and orders.
 * - The webhook (app/api/webhooks/tawk) stores each finished chat of a known
 *   customer as a closed support ticket, so the history stays in our database.
 *
 * Server-only module: TAWK_API_KEY and TAWK_WEBHOOK_SECRET never reach the browser.
 */

/** Subject prefix of the closed tickets that hold tawk.to transcripts. */
export const TAWK_TRANSCRIPT_SUBJECT = "Live chat";

/** HMAC-SHA256 of the email with the property's API key (tawk.to secure mode), hex. */
export function tawkVisitorHash(email: string, apiKey: string): string {
  return createHmac("sha256", apiKey).update(email).digest("hex");
}

/**
 * tawk.to custom attributes: keys are lower-case letters, digits and dashes,
 * values at most 255 characters, at most 50 keys.
 */
export function toTawkAttributes(input: Record<string, string | number | null | undefined>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [rawKey, value] of Object.entries(input)) {
    if (value === null || value === undefined || value === "") continue;
    const key = rawKey.toLowerCase().replace(/[^a-z0-9-]/g, "-");
    if (!key || Object.keys(out).length >= 50) continue;
    out[key] = String(value).slice(0, 255);
  }
  return out;
}

const ACTIVE_ORDER_STATUSES = ["PENDING", "CLAIMED", "IN_PROGRESS", "PAUSED", "AWAITING_CONFIRMATION"] as const;

export type TawkIdentity = {
  /** Set before the script loads (Tawk_API.visitor) or with setAttributes. */
  visitor: { name: string; email: string; hash: string } | null;
  attributes: Record<string, string>;
  tags: string[];
};

/** What the agent sees about a signed-in user. Null visitor when secure mode is not configured. */
export async function buildTawkIdentity(userId: string): Promise<TawkIdentity | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId, deletedAt: null },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!user) return null;

  const [orderCount, activeOrder] = await Promise.all([
    prisma.order.count({ where: { userId: user.id } }),
    prisma.order.findFirst({
      where: { userId: user.id, status: { in: [...ACTIVE_ORDER_STATUSES] } },
      orderBy: { createdAt: "desc" },
      select: { id: true, gameSlug: true, serviceSlug: true, status: true },
    }),
  ]);

  const apiKey = process.env.TAWK_API_KEY;
  const role = (user.role ?? "CUSTOMER").toLowerCase();
  const attributes = toTawkAttributes({
    "user-id": user.id,
    role,
    orders: orderCount,
    "active-order": activeOrder ? `${activeOrder.gameSlug} / ${activeOrder.serviceSlug} (${activeOrder.status})` : null,
    "active-order-link": activeOrder ? new URL(`/dashboard/admin/orders/${activeOrder.id}`, siteUrl()).toString() : null,
  });
  const tags = [role, activeOrder ? "active-order" : orderCount > 0 ? "past-customer" : "no-orders"];

  return {
    visitor: apiKey ? { name: user.name || user.email.split("@")[0], email: user.email, hash: tawkVisitorHash(user.email, apiKey) } : null,
    attributes,
    tags,
  };
}

// ---------------------------------------------------------------------------
// Webhooks
// ---------------------------------------------------------------------------

/** X-Tawk-Signature: hex HMAC-SHA1 of the raw body with the webhook secret. Constant-time compare. */
export function verifyTawkSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature || !secret) return false;
  const expected = Buffer.from(createHmac("sha1", secret).update(rawBody, "utf8").digest("hex"), "utf8");
  const given = Buffer.from(signature.trim().toLowerCase(), "utf8");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

type TranscriptMessage = {
  sender?: { t?: string; n?: string; id?: string };
  type?: string;
  msg?: string;
  time?: string;
  attchs?: { type?: string; content?: { file?: { url?: string; name?: string } } }[];
};

export type TawkTranscriptEvent = {
  event: "chat:transcript_created";
  time?: string;
  chat?: {
    id?: string;
    visitor?: { name?: string; email?: string };
    messages?: TranscriptMessage[];
  };
};

/** Text of one transcript line (attachments become "name: url"). Empty for system lines. */
export function transcriptLine(m: TranscriptMessage): { fromAgent: boolean; content: string; time: Date | null } | null {
  const who = m.sender?.t;
  if (who !== "a" && who !== "v") return null;
  const parts = [m.msg?.trim() ?? ""];
  for (const a of m.attchs ?? []) {
    const f = a.content?.file;
    if (f?.url) parts.push(`${f.name ?? "file"}: ${f.url}`);
  }
  const content = parts.filter(Boolean).join("\n").slice(0, 5000);
  if (!content) return null;
  const time = m.time ? new Date(m.time) : null;
  return { fromAgent: who === "a", content, time: time && !Number.isNaN(time.getTime()) ? time : null };
}

/**
 * Store a finished chat as a CLOSED support ticket of the customer whose
 * email the visitor used. Chats from unknown visitors stay in tawk.to only.
 * Idempotent: a second delivery of the same chat is ignored.
 */
export async function saveTawkTranscript(event: TawkTranscriptEvent): Promise<"saved" | "duplicate" | "no-user" | "empty"> {
  const chat = event.chat;
  const email = chat?.visitor?.email?.trim().toLowerCase();
  if (!chat?.id || !email) return "no-user";

  const user = await prisma.user.findFirst({
    where: { email: { equals: email, mode: "insensitive" }, deletedAt: null },
    select: { id: true },
  });
  if (!user) return "no-user";

  const lines = (chat.messages ?? []).map(transcriptLine).filter((l): l is NonNullable<typeof l> => l !== null);
  if (lines.length === 0) return "empty";

  const subject = `${TAWK_TRANSCRIPT_SUBJECT} #${chat.id.slice(-12)}`;
  const existing = await prisma.supportTicket.findFirst({ where: { customerId: user.id, subject }, select: { id: true } });
  if (existing) return "duplicate";

  const ended = event.time ? new Date(event.time) : new Date();
  const firstVisitorLine = lines.find((l) => !l.fromAgent) ?? lines[0];
  await prisma.supportTicket.create({
    data: {
      customerId: user.id,
      subject,
      description: sanitizeText(firstVisitorLine.content).slice(0, 2000),
      category: "OTHER",
      status: "CLOSED",
      resolvedAt: Number.isNaN(ended.getTime()) ? new Date() : ended,
      messages: {
        create: lines.map((l) => ({
          senderId: l.fromAgent ? null : user.id,
          isAdminReply: l.fromAgent,
          content: sanitizeText(l.content),
          ...(l.time ? { createdAt: l.time } : {}),
        })),
      },
    },
  });
  return "saved";
}
