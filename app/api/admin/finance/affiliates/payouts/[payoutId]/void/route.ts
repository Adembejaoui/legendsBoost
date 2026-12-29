import { NextResponse } from "next/server";
import { requireRole, financeErrorResponse, readJson } from "@/lib/finance/http";
import { voidAffiliatePayout } from "@/lib/affiliates/service";

/** Admin: cancel a recorded payout (money bounced or recorded by mistake). */
export async function POST(req: Request, { params }: { params: Promise<{ payoutId: string }> }) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    await voidAffiliatePayout(g.user.id, (await params).payoutId, await readJson(req));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
