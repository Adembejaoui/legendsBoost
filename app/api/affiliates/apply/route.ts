import { NextResponse } from "next/server";
import { applyAsAffiliate } from "@/lib/affiliates/applications";
import { financeErrorResponse, readJson } from "@/lib/finance/http";
import { clientIp, LIMITS, sharedRateLimit } from "@/lib/security/shared-rate-limit";

/** Public: "Become an affiliate" form. Always the same answer, also when the email already applied. */
export async function POST(req: Request) {
  const limit = await sharedRateLimit("affiliate-apply-ip", clientIp(req.headers), LIMITS.affiliateApplyPerIp);
  if (!limit.success) return NextResponse.json({ error: "Too many requests." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  try {
    await applyAsAffiliate(await readJson(req));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
