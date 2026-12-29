import { NextResponse } from "next/server";
import { requireRole, financeErrorResponse, readJson } from "@/lib/finance/http";
import { acceptApplication, refuseApplication } from "@/lib/affiliates/applications";

type Ctx = { params: Promise<{ applicationId: string }> };

/** Admin: accept an application; the body is the new affiliate (same fields as "New affiliate"). */
export async function POST(req: Request, { params }: Ctx) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    const a = await acceptApplication(g.user.id, (await params).applicationId, await readJson(req));
    return NextResponse.json({ affiliate: { id: a.id, slug: a.slug }, invited: a.invited }, { status: 201 });
  } catch (e) {
    return financeErrorResponse(e);
  }
}

/** Admin: refuse an application (the applicant gets a short email). */
export async function DELETE(_req: Request, { params }: Ctx) {
  const g = await requireRole("ADMIN");
  if (!g.ok) return g.response;
  try {
    await refuseApplication(g.user.id, (await params).applicationId);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
