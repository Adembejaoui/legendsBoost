import { NextResponse } from "next/server";
import { z } from "zod";
import { setCoach } from "@/lib/boosters/discipline";
import { disciplineError, requireRoleUser } from "@/lib/boosters/discipline-http";

const body = z.object({ isCoach: z.boolean() }).strict();

/** Admin: mark a booster as coach (can take coaching orders) or not. Audited. */
export async function PUT(req: Request, { params }: { params: Promise<{ userId: string }> }) {
  const r = await requireRoleUser("ADMIN");
  if (r.error) return r.error;
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  try {
    const { userId } = await params;
    return NextResponse.json(await setCoach(r.user.id, userId, parsed.data.isCoach));
  } catch (e) {
    return disciplineError(e);
  }
}
