import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/guards";
import { buildTawkIdentity } from "@/lib/support/tawk";

/**
 * Who the tawk.to chat widget should say the visitor is
 * (components/support/TawkChat.tsx). Signed out: { identity: null }, the
 * visitor chats as a guest. Admins get { admin: true }: they answer chats in
 * the tawk.to dashboard / apps, so the widget is hidden for them.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const noStore = { headers: { "Cache-Control": "private, no-store" } };
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ identity: null }, noStore);
  if (user.role === "ADMIN") return NextResponse.json({ admin: true, identity: null }, noStore);
  const identity = await buildTawkIdentity(user.id);
  return NextResponse.json({ identity }, noStore);
}
