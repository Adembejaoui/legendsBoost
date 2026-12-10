import { NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { saveTawkTranscript, verifyTawkSignature, type TawkTranscriptEvent } from "@/lib/support/tawk";

/**
 * tawk.to webhook (Administration > Settings > Webhooks in the tawk.to
 * dashboard, event "Chat Transcript Created", URL
 * https://<site>/api/webhooks/tawk). The X-Tawk-Signature header (HMAC-SHA1
 * of the raw body with TAWK_WEBHOOK_SECRET) is the authentication.
 * tawk.to retries for 12 hours on any non-2xx, so only a bad signature or a
 * real failure returns an error; other events are acknowledged and ignored.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const secret = process.env.TAWK_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 404 });

  const rawBody = await req.text();
  if (!verifyTawkSignature(rawBody, req.headers.get("x-tawk-signature"), secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: { event?: string };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (event.event !== "chat:transcript_created") return NextResponse.json({ received: true });

  try {
    const result = await saveTawkTranscript(event as TawkTranscriptEvent);
    return NextResponse.json({ received: true, result });
  } catch (e) {
    // Never log the payload (it holds the conversation and the visitor's email).
    logger.error("tawk.to webhook failed", { error: e instanceof Error ? e.name : "unknown" });
    return NextResponse.json({ received: false }, { status: 500 });
  }
}
