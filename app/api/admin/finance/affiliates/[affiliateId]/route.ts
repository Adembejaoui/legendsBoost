import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, financeErrorResponse, readJson } from "@/lib/finance/http";
import { setAffiliateActive, setAffiliateRates } from "@/lib/affiliates/service";

const body = z.object({ active: z.boolean() }).strict();

/** Admin: change the commission rates: { firstPercent, repeatPercent }. */
export async function PUT(req: Request, { params }: { params: Promise<{ affiliateId: string }> }) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    await setAffiliateRates(g.user.id, (await params).affiliateId, await readJson(req));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return financeErrorResponse(e);
  }
}

/** Admin: pause or resume an affiliate (never deleted: orders and payouts reference them). */
export async function PATCH(req: Request, { params }: { params: Promise<{ affiliateId: string }> }) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  try {
    await setAffiliateActive(g.user.id, (await params).affiliateId, parsed.data.active);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
