import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole, financeErrorResponse, readJson } from "@/lib/finance/http";
import { acceptAffiliateRules, setCommissionEmails } from "@/lib/affiliates/service";

const body = z.union([z.object({ acceptRules: z.string().max(40) }).strict(), z.object({ commissionEmails: z.boolean() }).strict()]);

/** Affiliate: accept the rules, or turn commission emails on or off. Nothing else is theirs to change. */
export async function PATCH(req: Request) {
  const g = await requireRole("AFFILIATE");
  if (!g.ok) return g.response;
  const parsed = body.safeParse(await readJson(req));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  try {
    if ("acceptRules" in parsed.data) await acceptAffiliateRules(g.user.id, parsed.data.acceptRules);
    else await setCommissionEmails(g.user.id, parsed.data.commissionEmails);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return financeErrorResponse(e);
  }
}
