import { NextResponse } from "next/server";
import { setEmailMarketing, setMarketingEmails, verifyEmailUnsubscribe, verifyUnsubscribe } from "@/lib/email/marketing";
import { appUrl } from "@/lib/email/send";
import { rateLimit } from "@/lib/rate-limit";

/**
 * Unsubscribe from marketing emails (no sign-in: the link is signed).
 *  - Mail apps' one-click button (List-Unsubscribe-Post, RFC 8058): u and t
 *    in the query, body "List-Unsubscribe=One-Click" -> 200.
 *  - The form on /unsubscribe: u and t in the form -> back to the page.
 *  - An extra address without an account has e (the address) instead of u.
 */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`unsubscribe:${ip}`, { windowMs: 60_000, maxRequests: 20 }).success) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }
  const url = new URL(req.url);
  const form = await req.formData().catch(() => null);
  const oneClick = form?.get("List-Unsubscribe") === "One-Click";
  const u = url.searchParams.get("u") ?? form?.get("u");
  const e = url.searchParams.get("e") ?? form?.get("e");
  const t = url.searchParams.get("t") ?? form?.get("t");
  const resubscribe = !oneClick && form?.get("resubscribe") === "1";
  const ok = u
    ? verifyUnsubscribe(u, t) && (await setMarketingEmails(u, resubscribe))
    : verifyEmailUnsubscribe(e, t) && (await setEmailMarketing(e, resubscribe));
  if (oneClick) return NextResponse.json({ ok }, { status: ok ? 200 : 400 });
  const back = new URL(`${appUrl()}/unsubscribe`);
  if (typeof u === "string" && u) back.searchParams.set("u", u);
  else if (typeof e === "string") back.searchParams.set("e", e);
  if (typeof t === "string") back.searchParams.set("t", t);
  back.searchParams.set("done", ok ? (resubscribe ? "resubscribed" : "unsubscribed") : "error");
  return NextResponse.redirect(back, 303);
}
