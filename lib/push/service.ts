// Server-only module.
/**
 * Browser push notifications (2026-12-05). Every in-app notification is also
 * sent to the browsers where the user turned push on (Notifications page).
 * Needs VAPID keys: NEXT_PUBLIC_VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY
 * (generate once with `npx web-push generate-vapid-keys`). Without them
 * nothing is sent. A subscription the push service reports as gone (404/410)
 * is deleted. Failures never break the notification itself.
 */
import webpush from "web-push";
import prisma from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { appUrl } from "@/lib/email/send";

export interface PushPayload {
  title: string;
  body: string;
  /** Page to open on click, relative to the site ("/dashboard/<orderId>"). */
  url: string;
  /** Same tag replaces an older notification of the same order. */
  tag?: string;
}

let configured: boolean | null = null;

export function pushConfigured(): boolean {
  if (configured !== null) return configured;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return (configured = false);
  try {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || appUrl(), publicKey, privateKey);
    configured = true;
  } catch (e) {
    logger.error("Push: invalid VAPID settings", { error: e instanceof Error ? e.message : "unknown" });
    configured = false;
  }
  return configured;
}

export async function sendPushToUser(userId: string, payload: PushPayload): Promise<void> {
  if (!pushConfigured()) return;
  const subs = await prisma.pushSubscription.findMany({ where: { userId } });
  if (subs.length === 0) return;
  const data = JSON.stringify(payload);
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, data, { TTL: 24 * 3600 });
        await prisma.pushSubscription.update({ where: { id: s.id }, data: { lastSuccessAt: new Date() } });
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode;
        if (status === 404 || status === 410) {
          await prisma.pushSubscription.delete({ where: { id: s.id } }).catch(() => undefined);
        } else {
          logger.warn("Push send failed", { status: status ?? null });
        }
      }
    })
  );
}
