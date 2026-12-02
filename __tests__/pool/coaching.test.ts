// @vitest-environment node
/** Coaching orders are only for boosters an admin marked as coach (2026-12-02). */
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({ default: {} }));

describe("coach-only orders", async () => {
  const { coachProblem } = await import("@/lib/pool/service");
  const { orderGameCount } = await import("@/lib/orders/game-count");

  it("non-coaches cannot see or take coaching; other services are unaffected", () => {
    expect(coachProblem({ isCoach: false }, "coaching")).toBe(true);
    expect(coachProblem({ isCoach: undefined }, "coaching")).toBe(true);
    expect(coachProblem({ isCoach: true }, "coaching")).toBe(false);
    expect(coachProblem({ isCoach: false }, "rank-boost")).toBe(false);
  });

  it("coaching counts hours and level boost counts levels gained", () => {
    expect(orderGameCount("valorant", "coaching", { hours: 3 })).toMatchObject({ kind: "coaching-hours", total: 3, unit: "coaching hours" });
    expect(orderGameCount("league-of-legends", "level-boost", { currentAccountLevel: 1, targetAccountLevel: 30 })).toMatchObject({ kind: "levels", total: 29 });
    expect(orderGameCount("league-of-legends", "level-boost", { currentAccountLevel: 30, targetAccountLevel: 30 })).toBeNull();
  });
});
