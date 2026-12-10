import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/guards";
import { getOrderPaymentStatus } from "@/lib/payments/checkout.service";

/**
 * Read-only payment state for the order owner (or an admin). The checkout
 * success page polls this; it never changes payment or order state.
 * Guest checkout (not signed in): allowed with ?session_id=<Stripe Checkout
 * session id> from the success link.
 */
export async function GET(req: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const user = await getSessionUser();
  const sessionId = new URL(req.url).searchParams.get("session_id");
  if (!user && !sessionId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { orderId } = await params;
  const status = await getOrderPaymentStatus(user?.id ?? null, user?.role ?? null, orderId, sessionId);
  if (!status) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  return NextResponse.json(status, { headers: { "Cache-Control": "no-store" } });
}
