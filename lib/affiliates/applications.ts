// Server-only module.
/** "Become an affiliate" (2026-12-29): anyone can apply, only an admin gives the role. */
import { z } from "zod";
import prisma from "@/lib/prisma";
import { audit } from "@/lib/audit";
import { getConfig } from "@/lib/config";
import { sendEmail } from "@/lib/email/send";
import { dispatchOutbox, enqueueOutbox } from "@/lib/payments/outbox";
import { AffiliateError, createAffiliate } from "./service";

/** Refused applications are deleted after this (when the next one comes in). */
const KEEP_REFUSED_DAYS = 180;

export const applicationSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    email: z.string().trim().toLowerCase().email().max(254),
    /** "twitch.tv/nova" is fine: https:// is added. */
    channel: z
      .string()
      .trim()
      .max(300)
      .transform((v) => (/^[a-z][a-z0-9+.-]*:/i.test(v) ? v : `https://${v}`))
      .refine((v) => {
        try {
          const u = new URL(v);
          return /^https?:$/.test(u.protocol) && u.hostname.includes(".") && !u.username;
        } catch {
          return false;
        }
      }),
    message: z.string().trim().min(20).max(1000),
    /** Hidden field: people leave it empty, bots fill it in. */
    website: z.string().max(300).optional(),
  })
  .strict();

/** Same answer whether or not the email already applied. */
export async function applyAsAffiliate(raw: unknown, now = new Date()): Promise<void> {
  if (!(await getConfig("affiliate_enabled"))) throw new AffiliateError("Applications are closed right now.", 403);
  const r = applicationSchema.safeParse(raw);
  if (!r.success) throw new AffiliateError("Check the fields and try again.", 400);
  const { website, ...data } = r.data;
  if (website) return;
  try {
    await prisma.$transaction(async (tx) => {
      const { id } = await tx.affiliateApplication.create({ data, select: { id: true } });
      await tx.affiliateApplication.deleteMany({ where: { status: "REJECTED", decidedAt: { lt: new Date(now.getTime() - KEEP_REFUSED_DAYS * 86_400_000) } } });
      await enqueueOutbox(tx, [
        { type: "NOTIFY", dedupeKey: `affiliate-application:${id}`, payload: { notification: "AFFILIATE_APPLICATION", recipients: "ADMINS", orderId: null, actorId: "system", metadata: { name: data.name } } },
      ]);
    });
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return; // already waiting
    throw e;
  }
  await dispatchOutbox();
}

export function pendingApplications() {
  return prisma.affiliateApplication.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 100 });
}

/** Accept: makes the affiliate (account, link, optional code, invitation email). `raw` = the same fields as "New affiliate". */
export async function acceptApplication(adminId: string, applicationId: string, raw: unknown) {
  const application = await prisma.affiliateApplication.findUnique({ where: { id: applicationId } });
  if (!application) throw new AffiliateError("Application not found.", 404);
  if (application.status !== "PENDING") throw new AffiliateError("Someone already decided this application.");
  // Two admins at once: the second one fails here, the email is taken.
  const affiliate = await createAffiliate(adminId, raw);
  await prisma.affiliateApplication.update({ where: { id: applicationId }, data: { status: "APPROVED", affiliateId: affiliate.id, decidedAt: new Date(), decidedById: adminId } });
  return affiliate;
}

export async function refuseApplication(adminId: string, applicationId: string): Promise<void> {
  const refused = await prisma.$transaction(async (tx) => {
    const r = await tx.affiliateApplication.updateMany({ where: { id: applicationId, status: "PENDING" }, data: { status: "REJECTED", decidedAt: new Date(), decidedById: adminId } });
    if (r.count === 0) throw new AffiliateError("Someone already decided this application.");
    await audit({ actorId: adminId, action: "AFFILIATE_APPLICATION_REFUSED", entityType: "affiliateApplication", entityId: applicationId }, tx);
    return tx.affiliateApplication.findUniqueOrThrow({ where: { id: applicationId } });
  });
  await sendEmail({
    to: refused.email,
    subject: "Your LegendsBoost affiliate application",
    text: `Hi ${refused.name},\n\nThank you for applying to our affiliate program. We cannot offer you a place right now. You are welcome to apply again later.`,
    footerHtml: "You received this email because this address was used to apply on LegendsBoost.",
  });
}
