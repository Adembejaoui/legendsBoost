import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth/guards";
import { findOpenLiveChat, sendLiveChatMessage } from "@/lib/support/live-chat";
import { checkRateLimit, SUPPORT_MESSAGE_RATE_LIMIT } from "@/lib/security/sanitize";

/**
 * The live chat widget (components/support/LiveChat.tsx).
 * GET: the signed-in user's open conversation (401 when signed out).
 * POST { content }: send a message (starts a conversation if none is open).
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role === "ADMIN") return NextResponse.json({ admin: true, chat: null }, { headers: { "Cache-Control": "no-store" } });
  const chat = await findOpenLiveChat(user.id);
  return NextResponse.json(
    {
      chat: chat && {
        id: chat.id,
        messages: chat.messages.map((m) => ({
          id: m.id,
          content: m.content,
          mine: !m.isAdminReply,
          name: m.isAdminReply ? (m.sender?.name ?? null) : null,
          createdAt: m.createdAt.toISOString(),
        })),
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

const bodySchema = z.object({ content: z.string().trim().min(1).max(2000) });

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role === "ADMIN") return NextResponse.json({ error: "Admins answer chats from the Support page." }, { status: 403 });

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid message" }, { status: 400 });

  const limit = checkRateLimit(user.id, SUPPORT_MESSAGE_RATE_LIMIT);
  if (!limit.allowed) return NextResponse.json({ error: "Too many messages" }, { status: 429 });

  try {
    const id = await sendLiveChatMessage(user.id, parsed.data.content);
    return NextResponse.json({ id }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (message.includes("Rate limit")) return NextResponse.json({ error: "Too many messages" }, { status: 429 });
    return NextResponse.json({ error: "Could not send" }, { status: 500 });
  }
}
