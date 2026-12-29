import { NextResponse } from "next/server";
import { recordClick } from "@/lib/affiliates/service";
import { logger } from "@/lib/logger";
import { clientIp, LIMITS, sharedRateLimit } from "@/lib/security/shared-rate-limit";

/** Public: a visitor opened an affiliate link. Answers whether it is an active affiliate. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { ref?: unknown } | null;
  try {
    const limit = await sharedRateLimit("affiliate-click-ip", clientIp(req.headers), LIMITS.affiliateClickPerIp);
    if (!limit.success) return NextResponse.json({ valid: false }, { status: 429 });
    return NextResponse.json({ valid: await recordClick(body?.ref) }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    logger.error("Affiliate click failed", { error: e instanceof Error ? e.name : "unknown" });
    return NextResponse.json({ valid: false }, { status: 500 });
  }
}
