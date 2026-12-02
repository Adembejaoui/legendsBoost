// @vitest-environment node
/**
 * Order update emails (2026-12-02): customers only, at most one progress
 * email per order every 6 hours, off when the customer turned them off.
 */
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";

vi.mock("@/lib/prisma", async () => ({ default: await (await import("../support/pg-test-db")).getTestPrisma() }));

import { closeTestDb, getTestPrisma, uid } from "../support/pg-test-db";
import { seedUser } from "../support/payment-fixtures";
import { orderUpdateEmail, queueOrderUpdateEmail } from "@/lib/email/order-update";

let prisma: Awaited<ReturnType<typeof getTestPrisma>>;
beforeAll(async () => {
  prisma = await getTestPrisma();
}, 60_000);
afterAll(closeTestDb);

const rows = (orderId: string) => prisma.outboxEvent.findMany({ where: { type: "EMAIL_ORDER_UPDATE", dedupeKey: { contains: orderId } } });

describe("order update emails", () => {
  it("started, progress and completed are queued for a customer; progress at most once per 6 hours", async () => {
    const customer = await seedUser("CUSTOMER");
    const orderId = uid("order");
    const t0 = Date.UTC(2026, 11, 2, 0, 30);
    await queueOrderUpdateEmail(customer.id, "ORDER_STARTED", orderId, t0);
    await queueOrderUpdateEmail(customer.id, "ORDER_PROGRESS_UPDATED", orderId, t0);
    await queueOrderUpdateEmail(customer.id, "ORDER_PROGRESS_UPDATED", orderId, t0 + 3_600_000);
    await queueOrderUpdateEmail(customer.id, "ORDER_PROGRESS_UPDATED", orderId, t0 + 7 * 3_600_000);
    await queueOrderUpdateEmail(customer.id, "ORDER_COMPLETED", orderId, t0);
    await queueOrderUpdateEmail(customer.id, "NEW_MESSAGE", orderId, t0);
    const kinds = (await rows(orderId)).map((r) => (r.payload as { kind: string }).kind).sort();
    expect(kinds).toEqual(["completed", "progress", "progress", "started"]);
  });

  it("nothing for boosters, or when the customer turned them off", async () => {
    const booster = await seedUser("BOOSTER");
    const off = await seedUser("CUSTOMER");
    await prisma.customerProfile.upsert({ where: { userId: off.id }, update: { orderUpdateEmails: false }, create: { userId: off.id, orderUpdateEmails: false } });
    const orderId = uid("order");
    await queueOrderUpdateEmail(booster.id, "ORDER_STARTED", orderId);
    await queueOrderUpdateEmail(off.id, "ORDER_STARTED", orderId);
    expect(await rows(orderId)).toHaveLength(0);
  });

  it("the email links to the order and says how to turn it off", () => {
    const m = orderUpdateEmail({ to: "c@example.test", kind: "completed", orderId: "o1", reference: "ABC12345", gameSlug: "league-of-legends", serviceName: "Rank Boost" });
    expect(m.subject).toBe("Order #ABC12345 is completed");
    expect(m.action?.url).toMatch(/\/dashboard\/o1$/);
    expect(m.text).toMatch(/turn off these emails/);
  });
});
