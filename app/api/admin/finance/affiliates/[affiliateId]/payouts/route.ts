import { NextResponse } from "next/server";
import { requireRole, financeErrorResponse, readJson } from "@/lib/finance/http";
import { recordAffiliatePayout } from "@/lib/affiliates/service";

/** Admin: record money already sent to an affiliate. */
export async function POST(req: Request, { params }: { params: Promise<{ affiliateId: string }> }) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    const payout = await recordAffiliatePayout(g.user.id, (await params).affiliateId, await readJson(req));
    return NextResponse.json({ payoutId: payout.id }, { status: 201 });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
