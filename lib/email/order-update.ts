// Server-only module.
/**
 * Order update emails to the customer (2026-12-02): the booster started,
 * posted progress, or the order is completed. Queued from the in-app
 * notification (createNotification), sent by the outbox. Progress emails are
 * grouped: at most one per order every 6 hours. Customers can turn them off
 * in their profile (customerProfile.orderUpdateEmails).
 */
import prisma from "@/lib/prisma";
import { buildOrderSummary } from "@/lib/orders/order-summary";
import { gameTheme } from "@/components/orders/workspace/game-theme";
import { logger } from "@/lib/logger";
import { appUrl, emailConfigured, sendEmail, type EmailMessage } from "./send";

export type OrderUpdateKind = "started" | "progress" | "completed";

/** In-app notification type -> email kind. */
export const ORDER_UPDATE_EMAIL_KINDS: Partial<Record<string, OrderUpdateKind>> = {
  ORDER_STARTED: "started",
  ORDER_PROGRESS_UPDATED: "progress",
  ORDER_COMPLETED: "completed",
};

const PROGRESS_EMAIL_EVERY_MS = 6 * 3_600_000;

export function orderUpdateEmail(p: {
  to: string;
  kind: OrderUpdateKind;
  orderId: string;
  reference: string;
  gameSlug: string;
  serviceName: string;
}): EmailMessage {
  const theme = gameTheme(p.gameSlug);
  const copy = {
    started: {
      subject: `Your booster started order #${p.reference}`,
      text: `Your booster has started your ${p.serviceName} (order #${p.reference}). You can follow the progress and chat with them on your order page.`,
      action: "Follow your order",
    },
    progress: {
      subject: `New progress on order #${p.reference}`,
      text: `Your booster posted new progress on your ${p.serviceName} (order #${p.reference}). See the latest rank or games on your order page.`,
      action: "See the progress",
    },
    completed: {
      subject: `Order #${p.reference} is completed`,
      text: `Your ${p.serviceName} (order #${p.reference}) is completed. Thank you for your trust! You can leave a review and a tip for your booster on your order page.`,
      action: "Review your booster",
    },
  }[p.kind];
  return {
    to: p.to,
    subject: copy.subject,
    text: [copy.text, "You can turn off these emails in your profile."].join("\n\n"),
    accent: theme.accent,
    onAccent: theme.onAccent,
    action: { label: copy.action, url: `${appUrl()}/dashboard/${p.orderId}` },
  };
}

/**
 * Queue the email for a customer notification. Never throws: an email
 * problem must not stop the notification or the action behind it.
 */
export async function queueOrderUpdateEmail(userId: string, type: string, orderId: string | undefined, now = Date.now()): Promise<void> {
  const kind = ORDER_UPDATE_EMAIL_KINDS[type];
  if (!kind || !orderId) return;
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, deletedAt: true, customerProfile: { select: { orderUpdateEmails: true } } },
    });
    if (!user || user.deletedAt || (user.role ?? "CUSTOMER") !== "CUSTOMER") return;
    if (user.customerProfile?.orderUpdateEmails === false) return;
    const bucket = kind === "progress" ? `:${Math.floor(now / PROGRESS_EMAIL_EVERY_MS)}` : "";
    await prisma.outboxEvent.createMany({
      data: [{ type: "EMAIL_ORDER_UPDATE", payload: { orderId, kind }, dedupeKey: `order-update-email:${kind}:${orderId}${bucket}` }],
      skipDuplicates: true,
    });
  } catch (e) {
    logger.warn("Order update email not queued", { kind, error: e instanceof Error ? e.message : "unknown" });
  }
}

/** Outbox handler. Throws when the provider refused, so the outbox retries. */
export async function sendOrderUpdateEmail(p: { orderId: string; kind: OrderUpdateKind }): Promise<void> {
  const order = await prisma.order.findUnique({
    where: { id: p.orderId },
    include: { user: { select: { email: true, deletedAt: true, customerProfile: { select: { orderUpdateEmails: true } } } } },
  });
  if (!order?.user?.email || order.user.deletedAt || order.user.customerProfile?.orderUpdateEmails === false) return;
  const s = buildOrderSummary({ ...order, pricingSnapshot: null });
  const { sent } = await sendEmail(
    orderUpdateEmail({ to: order.user.email, kind: p.kind, orderId: order.id, reference: s.reference, gameSlug: order.gameSlug, serviceName: s.serviceName })
  );
  if (!sent && emailConfigured()) throw new Error("Order update email not accepted");
}
