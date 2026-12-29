import { NextResponse } from "next/server";
import { requireRole, financeErrorResponse, readJson } from "@/lib/finance/http";
import { createAffiliate } from "@/lib/affiliates/service";

/** Admin: add an affiliate (sign-in account, invitation email, optional discount code). */
export async function POST(req: Request) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    const a = await createAffiliate(g.user.id, await readJson(req));
    return NextResponse.json({ affiliate: { id: a.id, slug: a.slug }, invited: a.invited }, { status: 201 });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
