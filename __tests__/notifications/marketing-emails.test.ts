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
  audienceWhere, createCampaign, marketingEmail, sendMarketingEmail, setMarketingEmails, unsubscribeSignature, verifyUnsubscribe,
} from "@/lib/email/marketing";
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
});
