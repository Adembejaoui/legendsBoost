import { NextResponse } from "next/server";
import { requireRole, financeErrorResponse, readJson } from "@/lib/finance/http";
import { setAffiliateCode } from "@/lib/affiliates/service";

/** Admin: give an affiliate a discount code, or replace the one they have. */
export async function PUT(req: Request, { params }: { params: Promise<{ affiliateId: string }> }) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    const coupon = await setAffiliateCode(g.user.id, (await params).affiliateId, await readJson(req));
    return NextResponse.json({ code: coupon.code });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
