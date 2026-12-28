import { describe, expect, it } from "vitest";
import { getDivision, isTargetAboveCurrent, randomRankPair, rankSystems } from "@/lib/catalog/rank-systems";

describe("randomRankPair", () => {
  it.each(rankSystems.filter((s) => s.tiers.some((t) => t.divisions?.length)).map((s) => s.id))("%s: always a valid pair with divisions, target above current", (id) => {
    const steps = [0, 0.13, 0.37, 0.5, 0.71, 0.93, 0.999999];
    for (const a of steps) {
      for (const b of steps) {
        const draws = [a, b];
        const pair = randomRankPair(id, () => draws.shift()!)!;
        expect(getDivision(id, pair.current.tierId, pair.current.divisionId!)).toBeDefined();
        expect(getDivision(id, pair.target.tierId, pair.target.divisionId!)).toBeDefined();
        expect(isTargetAboveCurrent(id, pair.current, pair.target)).toBe(true);
      }
    }
  });
  it("unknown system: null", () => expect(randomRankPair("nope")).toBeNull());
});
