import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, financeErrorResponse, readJson } from "@/lib/finance/http";
import { decideAffiliateWarning } from "@/lib/affiliates/warnings";

const body = z.object({ refuse: z.boolean() }).strict();

/** Admin: a suspicious order is fine, or the customer does not count for the affiliate. */
export async function POST(req: Request, { params }: { params: Promise<{ warningId: string }> }) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  try {
    await decideAffiliateWarning(g.user.id, (await params).warningId, parsed.data.refuse);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
