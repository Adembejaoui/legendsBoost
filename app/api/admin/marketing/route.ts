import { after, NextResponse } from "next/server";
import { z } from "zod";
import { requireRoleUser } from "@/lib/boosters/discipline-http";
import { dispatchOutbox } from "@/lib/payments/outbox";
import { logger } from "@/lib/logger";
import {
  MARKETING_AUDIENCES, MarketingError, campaignInputSchema, countAudience, createCampaign, sendTestEmail, type MarketingAudience,
} from "@/lib/email/marketing";

/** Admin: how many customers an audience reaches (?audience=ordered&game=league-of-legends). */
export async function GET(req: Request) {
  const r = await requireRoleUser("ADMIN");
  if (r.error) return r.error;
  const url = new URL(req.url);
  const audience = url.searchParams.get("audience") ?? "all";
  if (!(audience in MARKETING_AUDIENCES)) return NextResponse.json({ error: "Unknown audience." }, { status: 400 });
  const game = audience === "ordered" ? url.searchParams.get("game") || null : null;
  return NextResponse.json({ count: await countAudience(audience as MarketingAudience, game) });
}

const body = z.object({ action: z.enum(["test", "send"]), campaign: z.unknown() }).strict();

/** Admin: send a test to yourself, or send the campaign to every matching customer. */
export async function POST(req: Request) {
  const r = await requireRoleUser("ADMIN");
  if (r.error) return r.error;
  const outer = body.safeParse(await req.json().catch(() => null));
  if (!outer.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  const parsed = campaignInputSchema.safeParse(outer.data.campaign);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid campaign." }, { status: 400 });
  try {
    if (outer.data.action === "test") return NextResponse.json(await sendTestEmail(r.user.id, parsed.data));
    const out = await createCampaign(r.user.id, parsed.data);
    // Start sending now; the outbox-dispatch cron sends the rest (about 80 every 5 minutes).
    after(() => dispatchOutbox({ limit: 80, types: ["EMAIL_MARKETING"] }));
    return NextResponse.json(out);
  } catch (e) {
    if (e instanceof MarketingError) return NextResponse.json({ error: e.message }, { status: e.status });
    logger.error("Marketing campaign failed", { error: e instanceof Error ? e.message : "unknown" });
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
