import { NextResponse } from "next/server";
import { requireRole } from "@/lib/finance/http";
import { PayoutMethodError, revealAffiliatePayoutMethod } from "@/lib/finance/payout-methods";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

/** Admin: the affiliate's payment details, to pay them (audited). POST so it is never cached or prefetched. */
export async function POST(_req: Request, { params }: { params: Promise<{ affiliateId: string }> }) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    return NextResponse.json({ details: await revealAffiliatePayoutMethod(g.user.id, (await params).affiliateId) }, { headers: NO_STORE });
  } catch (e) {
    if (e instanceof PayoutMethodError) return NextResponse.json({ error: e.message }, { status: e.status, headers: NO_STORE });
    return NextResponse.json({ error: "Could not read the payment details." }, { status: 500, headers: NO_STORE });
  }
}
