import prisma from "@/lib/prisma";
import { addSupportMessage, createSupportTicket } from "@/lib/support/service";

/**
 * Live chat (2026-12-05): the site's own chat widget, for signed-in customers.
 * A conversation is an ordinary support ticket with this subject, so admins
 * answer it on the Support page and get the usual bell / push alerts. While
 * the ticket is open, new messages go to it; once resolved or closed, the next
 * message starts a new one.
 */
export const LIVE_CHAT_SUBJECT = "Live chat";

const OPEN_STATUSES = ["OPEN", "IN_PROGRESS", "WAITING_FOR_CUSTOMER"] as const;

export async function findOpenLiveChat(customerId: string) {
  return prisma.supportTicket.findFirst({
    where: { customerId, subject: LIVE_CHAT_SUBJECT, status: { in: [...OPEN_STATUSES] } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      status: true,
      messages: {
        orderBy: { createdAt: "asc" },
        take: 200,
        select: { id: true, content: true, isAdminReply: true, createdAt: true, sender: { select: { name: true } } },
      },
    },
  });
}

/** Send a customer message: to the open live chat, or a new one. */
export async function sendLiveChatMessage(customerId: string, content: string) {
  const open = await prisma.supportTicket.findFirst({
    where: { customerId, subject: LIVE_CHAT_SUBJECT, status: { in: [...OPEN_STATUSES] } },
    orderBy: { createdAt: "desc" },
    select: { id: true },
  });
  if (open) {
    await addSupportMessage(open.id, customerId, content, false);
    return open.id;
  }
  const ticket = await createSupportTicket(customerId, {
    subject: LIVE_CHAT_SUBJECT,
    description: content,
    category: "OTHER",
  });
  return ticket.id;
}
