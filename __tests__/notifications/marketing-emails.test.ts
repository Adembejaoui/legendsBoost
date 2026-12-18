// @vitest-environment node
/**
 * Marketing emails (2026-12-18): only subscribed customers are queued, one
 * outbox row each; the unsubscribe link is signed; unsubscribed customers are
 * skipped even after queueing; marketing rows stay out of the default dispatch.
 */
import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from "vitest";

vi.mock("@/lib/prisma", async () => ({ default: await (await import("../support/pg-test-db")).getTestPrisma() }));

import { closeTestDb, getTestPrisma } from "../support/pg-test-db";
import { seedUser } from "../support/payment-fixtures";
import {
  audienceWhere, campaignInputSchema, createCampaign, marketingEmail, sendMarketingEmail, setEmailMarketing, setMarketingEmails, unsubscribeSignature,
  verifyEmailUnsubscribe, verifyUnsubscribe,
} from "@/lib/email/marketing";
import { parseExtraEmails } from "@/lib/email/marketing-extras";
import { dispatchOutbox } from "@/lib/payments/outbox";

let prisma: Awaited<ReturnType<typeof getTestPrisma>>;
beforeAll(async () => {
  process.env.AUTH_SECRET ??= "test-secret";
  prisma = await getTestPrisma();
}, 60_000);
afterAll(closeTestDb);
afterEach(() => vi.unstubAllGlobals());

const campaign = { subject: "Hi {name}", body: "A weekend offer for you.", buttonLabel: "", buttonUrl: "", audience: "all" as const, gameSlug: "" };

describe("marketing emails", () => {
  it("queues one email per subscribed customer, never boosters, admins, unsubscribed or deleted accounts", async () => {
    const admin = await seedUser("ADMIN");
    const yes = await seedUser("CUSTOMER");
    const off = await seedUser("CUSTOMER");
    const gone = await seedUser("CUSTOMER");
    const booster = await seedUser("BOOSTER");
    await setMarketingEmails(off.id, false);
    await prisma.user.update({ where: { id: gone.id }, data: { deletedAt: new Date() } });

    const out = await createCampaign(admin.id, campaign);
    const rows = await prisma.outboxEvent.findMany({ where: { type: "EMAIL_MARKETING", dedupeKey: { startsWith: `marketing:${out.id}:` } } });
    const users = rows.map((r) => (r.payload as { userId: string }).userId);
    expect(users).toContain(yes.id);
    for (const u of [off.id, gone.id, booster.id, admin.id]) expect(users).not.toContain(u);
    expect(rows).toHaveLength(out.recipientCount);
    expect(await prisma.user.count({ where: audienceWhere("all") })).toBe(out.recipientCount);
  });

  it("the unsubscribe link is signed per user", () => {
    const sig = unsubscribeSignature("user_a");
    expect(verifyUnsubscribe("user_a", sig)).toBe(true);
    expect(verifyUnsubscribe("user_b", sig)).toBe(false);
    expect(verifyUnsubscribe("user_a", "x".repeat(32))).toBe(false);
    expect(verifyUnsubscribe(undefined, sig)).toBe(false);
  });

  it("the email has the first name, an unsubscribe link and the one-click headers", () => {
    const m = marketingEmail({ to: "c@t.test", userId: "u1", name: "Sam Lee", subject: "Hi {name}", body: "Hello {name}!", buttonLabel: "Go", buttonUrl: "/games" });
    expect(m.subject).toBe("Hi Sam");
    expect(m.text).toBe("Hello Sam!");
    expect(m.action?.url).toMatch(/^https?:\/\/[^/]+\/games$/);
    expect(m.footerText).toMatch(/\/unsubscribe\?u=u1&t=/);
    expect(m.headers?.["List-Unsubscribe"]).toMatch(/\/api\/email\/unsubscribe\?u=u1&t=/);
    expect(m.headers?.["List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
  });

  it("skips a customer who unsubscribed after the campaign was queued", async () => {
    const admin = await seedUser("ADMIN");
    const c = await seedUser("CUSTOMER");
    const out = await createCampaign(admin.id, campaign);
    await setMarketingEmails(c.id, false);
    const fetchSpy = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    process.env.RESEND_API_KEY = "re_test";
    process.env.EMAIL_FROM = "LB <no-reply@t.test>";
    try {
      await sendMarketingEmail({ campaignId: out.id, userId: c.id });
    } finally {
      delete process.env.RESEND_API_KEY;
      delete process.env.EMAIL_FROM;
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("default dispatch leaves marketing rows alone; asking for them sends them", async () => {
    const admin = await seedUser("ADMIN");
    await seedUser("CUSTOMER");
    const out = await createCampaign(admin.id, campaign);
    const pending = () => prisma.outboxEvent.count({ where: { status: "PENDING", dedupeKey: { startsWith: `marketing:${out.id}:` } } });
    const before = await pending();
    await dispatchOutbox({ limit: 500 });
    expect(await pending()).toBe(before);
    await dispatchOutbox({ limit: 500, types: ["EMAIL_MARKETING"] });
    expect(await pending()).toBe(0);
  });

  it("parses pasted extra addresses", () => {
    const out = parseExtraEmails("A@x.test, b@y.test;\nSam <c@z.test>\n a@x.test  nope");
    expect(out.emails).toEqual(["a@x.test", "b@y.test", "c@z.test"]);
    expect(out.invalid).toEqual(["nope"]);
    expect(campaignInputSchema.safeParse({ ...campaign, extraEmails: "nope" }).success).toBe(false);
    expect(campaignInputSchema.safeParse({ ...campaign, audience: "none", extraEmails: "" }).success).toBe(false);
    expect(campaignInputSchema.safeParse({ ...campaign, audience: "none", extraEmails: "a@x.test" }).success).toBe(true);
  });

  it("extra addresses: non-customers queued by address, customers once, unsubscribed skipped", async () => {
    const admin = await seedUser("ADMIN");
    const inAudience = await seedUser("CUSTOMER");
    const off = await seedUser("CUSTOMER");
    await setMarketingEmails(off.id, false);
    await setEmailMarketing("Gone@Outside.test", false);
    const extraEmails = [`${inAudience.id}@t.test`.toUpperCase(), `${off.id}@t.test`, "new@outside.test", "gone@outside.test"].join("\n");

    const out = await createCampaign(admin.id, { ...campaign, extraEmails });
    const rows = await prisma.outboxEvent.findMany({ where: { dedupeKey: { startsWith: `marketing:${out.id}:` } } });
    const payloads = rows.map((r) => r.payload as { userId?: string; email?: string });
    expect(payloads.filter((p) => p.userId === inAudience.id)).toHaveLength(1);
    expect(payloads.some((p) => p.userId === off.id)).toBe(false);
    expect(payloads.filter((p) => p.email)).toEqual([{ campaignId: out.id, email: "new@outside.test" }]);
    expect(out.extraCount).toBe(1);
    expect(out.skipped).toBe(2);
    expect(rows).toHaveLength(out.recipientCount);

    const only = await createCampaign(admin.id, { ...campaign, audience: "none", extraEmails: "new@outside.test" });
    expect(only.recipientCount).toBe(1);
  });

  it("an extra address gets its own signed unsubscribe link and is skipped once unsubscribed", async () => {
    const m = marketingEmail({ to: "new2@outside.test", userId: null, name: null, subject: "Hi {name}", body: "Hello" });
    expect(m.subject).toBe("Hi there");
    const link = new URL(m.footerText!.replace("Unsubscribe: ", ""));
    expect(link.searchParams.get("e")).toBe("new2@outside.test");
    expect(verifyEmailUnsubscribe("new2@outside.test", link.searchParams.get("t"))).toBe(true);
    expect(verifyEmailUnsubscribe("other@outside.test", link.searchParams.get("t"))).toBe(false);
    expect(m.headers?.["List-Unsubscribe"]).toMatch(/\/api\/email\/unsubscribe\?e=/);

    const admin = await seedUser("ADMIN");
    const out = await createCampaign(admin.id, { ...campaign, audience: "none", extraEmails: "new2@outside.test" });
    await setEmailMarketing("new2@outside.test", false);
    const fetchSpy = vi.fn(async () => new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    process.env.RESEND_API_KEY = "re_test";
    process.env.EMAIL_FROM = "LB <no-reply@t.test>";
    try {
      await sendMarketingEmail({ campaignId: out.id, email: "new2@outside.test" });
      expect(fetchSpy).not.toHaveBeenCalled();
      await setEmailMarketing("new2@outside.test", true);
      await sendMarketingEmail({ campaignId: out.id, email: "new2@outside.test" });
      expect(fetchSpy).toHaveBeenCalledTimes(1);
    } finally {
      delete process.env.RESEND_API_KEY;
      delete process.env.EMAIL_FROM;
    }
  });
});
