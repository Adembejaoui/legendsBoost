import { NextResponse } from "next/server";
import { requireRole, financeErrorResponse } from "@/lib/finance/http";
import { sendAffiliateInvite } from "@/lib/affiliates/service";

/** Admin: send the invitation email again (the earlier link stops working). */
export async function POST(_req: Request, { params }: { params: Promise<{ affiliateId: string }> }) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    if (!(await sendAffiliateInvite((await params).affiliateId))) return NextResponse.json({ error: "The email could not be sent." }, { status: 502 });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
