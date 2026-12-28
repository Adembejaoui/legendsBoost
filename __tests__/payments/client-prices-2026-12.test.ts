import { describe, expect, it } from "vitest";
import { getGameServiceOffer } from "@/lib/catalog/game-services";
import { getCheckoutConfig } from "@/lib/config/checkout-options";
import { calculateQuote } from "@/lib/pricing/engine";
import { validateOrderInput } from "@/lib/pricing/order-input";
import { validateServicePriceAgainstCatalog, type ServicePriceConfig, type ServicePriceInput } from "@/lib/pricing/price-config";
import { buildClientPriceInput, CLIENT_PRICE_SPECS } from "@/lib/pricing/client-prices-2026-12";
import { computeStartingPrice } from "@/lib/catalog/storefront";
import { getRankSystem } from "@/lib/catalog/rank-systems";

/** Client price files 2026-12-28 (EUR cents). */
const POLICY = { id: "pol", platformFeeBps: 2000, boosterShareBps: 8000 };

function input(gameSlug: string, serviceSlug: string): ServicePriceInput {
  const checkout = getCheckoutConfig(gameSlug, serviceSlug)!;
  // As in production: extras and modes come from the version replaced (here: all free).
  const previous = {
    currency: "EUR",
    optionPricing: Object.fromEntries((checkout.options ?? []).map((o) => [o.id, { type: "fixed" as const, amount: 0 }])),
    modePricing: Object.fromEntries((checkout.modes ?? []).map((m) => [m.id, { type: "fixed" as const, amount: 0 }])),
  };
  return buildClientPriceInput(gameSlug, serviceSlug, previous);
}

function asConfig(i: ServicePriceInput): ServicePriceConfig {
  return {
    id: "p", version: 1, gameSlug: i.gameSlug, serviceSlug: i.serviceSlug, currency: i.currency, pricingModel: i.pricingModel,
    baseAmount: i.baseAmount, stepAmounts: i.stepAmounts ?? null, unitFieldKey: i.unitFieldKey ?? null, unitAmount: i.unitAmount ?? null,
    optionPricing: i.optionPricing, modePricing: i.modePricing,
  };
}

function total(gameSlug: string, serviceSlug: string, configuration: Record<string, unknown>, selectedMode?: "solo" | "duo") {
  const offer = getGameServiceOffer(gameSlug, serviceSlug)!;
  const checkout = getCheckoutConfig(gameSlug, serviceSlug)!;
  const modes = (checkout.modes ?? []).filter((m) => m.enabled).map((m) => m.id);
  const v = validateOrderInput(offer, checkout, {
    gameSlug, serviceSlug, configuration, selectedOptions: [], selectedMode: selectedMode ?? (modes.includes("solo") ? "solo" : undefined),
  });
  if (!v.ok) throw new Error(v.errors.join("; "));
  const r = calculateQuote(offer, checkout, asConfig(input(gameSlug, serviceSlug)), POLICY, v.value);
  if (!r.ok) throw new Error(r.reason);
  expect(r.quote.currency).toBe("EUR");
  return r.quote.totalAmount;
}

const rank = (tierId: string, divisionId: string | null) => ({ tierId, divisionId });

describe("client price files 2026-12-28", () => {
  it("every price is valid against the catalog", () => {
    expect(Object.keys(CLIENT_PRICE_SPECS)).toHaveLength(10);
    for (const key of Object.keys(CLIENT_PRICE_SPECS)) {
      const [g, s] = key.split(":");
      expect(validateServicePriceAgainstCatalog(input(g, s)), key).toEqual([]);
    }
  });

  it("LoL Net Win: per win by division (Silver II EUR 1.65, Diamond IV 4.60, Diamond III 6.90, Master 19)", () => {
    const win = (r: ReturnType<typeof rank>) => total("league-of-legends", "win-boost", { currentRank: r, server: "EUW1", wins: 2 });
    expect(win(rank("iron", "iv"))).toBe(2 * 102);
    expect(win(rank("silver", "iii"))).toBe(2 * 120);
    expect(win(rank("silver", "ii"))).toBe(2 * 165);
    expect(win(rank("gold", "i"))).toBe(2 * 265);
    expect(win(rank("diamond", "iv"))).toBe(2 * 460);
    expect(win(rank("diamond", "iii"))).toBe(2 * 690);
    expect(win(rank("diamond", "i"))).toBe(2 * 998);
    expect(win(rank("master", null))).toBe(2 * 1900);
  });

  it("TFT Win Boost uses the LoL Net Win prices", () => {
    expect(total("teamfight-tactics", "win-boost", { currentRank: rank("platinum", "ii"), wins: 3 })).toBe(3 * 391);
  });

  it("Placements: Unranked when no rank is given, else by rank (LoL and TFT the same)", () => {
    expect(total("league-of-legends", "placement-boost", { server: "EUW1", placementsRemaining: 5 })).toBe(5 * 180);
    expect(total("league-of-legends", "placement-boost", { server: "EUW1", placementsRemaining: 5, currentRank: rank("iron", "ii") })).toBe(5 * 100);
    expect(total("league-of-legends", "placement-boost", { server: "EUW1", placementsRemaining: 2, currentRank: rank("diamond", "i") })).toBe(2 * 500);
    expect(total("teamfight-tactics", "placement-boost", { placementsRemaining: 5, currentRank: rank("gold", "iv") })).toBe(5 * 219);
    expect(total("teamfight-tactics", "placement-boost", { placementsRemaining: 1 })).toBe(180);
  });

  it("Arena: per net win; the fifth rank (shown as Platinum) is EUR 3.45", () => {
    expect(getRankSystem("lol-arena")!.tiers.find((t) => t.id === "gladiator")!.name).toBe("Platinum");
    expect(total("league-of-legends", "arena-boost", { currentRank: rank("wood", null), arenaWins: 2 })).toBe(2 * 155);
    expect(total("league-of-legends", "arena-boost", { currentRank: rank("gladiator", null), arenaWins: 1 })).toBe(345);
  });

  it("Level Boost: the PDF examples (1-15 EUR 38, 15-30 EUR 80, 1-30 EUR 118), max level 30", () => {
    const level = (from: number, to: number) => total("league-of-legends", "level-boost", { server: "EUW1", currentAccountLevel: from, targetAccountLevel: to });
    expect(level(1, 15)).toBe(3800);
    expect(level(15, 30)).toBe(8000);
    expect(level(1, 30)).toBe(11800);
    expect(() => level(1, 31)).toThrow();
  });

  it("Normal Games: EUR 1.50 a game, EUR 1.80 a win, Duo at the same price", () => {
    expect(total("league-of-legends", "normal-matches", { matches: 4 })).toBe(600);
    expect(total("league-of-legends", "normal-matches", { matches: 4, countType: "wins" })).toBe(720);
    expect(total("league-of-legends", "normal-matches", { matches: 4 }, "duo")).toBe(600);
    expect(getCheckoutConfig("league-of-legends", "normal-matches")!.modes!.map((m) => m.id)).toEqual(["solo", "duo"]);
  });

  it("VALORANT Win Boost and Placements by division; Unrated EUR 1.50, 1 to 10 games", () => {
    expect(total("valorant", "win-boost", { currentRank: rank("platinum", "2"), wins: 1 })).toBe(395);
    expect(total("valorant", "win-boost", { currentRank: rank("immortal", "3"), wins: 1 })).toBe(1478);
    expect(total("valorant", "win-boost", { currentRank: rank("radiant", null), wins: 1 })).toBe(2735);
    expect(total("valorant", "placement-boost", { placementsRemaining: 5 })).toBe(5 * 155);
    expect(total("valorant", "placement-boost", { placementsRemaining: 1, currentRank: rank("ascendant", "2") })).toBe(365);
    expect(total("valorant", "unrated-matches", { matches: 10 })).toBe(1500);
    expect(() => total("valorant", "unrated-matches", { matches: 11 })).toThrow();
  });

  it("the 'from' price is the cheapest rank, also when the rank is optional", () => {
    const from = (g: string, s: string) => computeStartingPrice(getGameServiceOffer(g, s)!, getCheckoutConfig(g, s)!, asConfig(input(g, s)), POLICY)!.amount;
    expect(from("league-of-legends", "arena-boost")).toBe(155);
    expect(from("league-of-legends", "level-boost")).toBe(200);
    expect(from("league-of-legends", "normal-matches")).toBe(150);
    expect(from("league-of-legends", "win-boost")).toBe(102);
    expect(from("league-of-legends", "placement-boost")).toBe(100);
    expect(from("teamfight-tactics", "placement-boost")).toBe(100);
    expect(from("teamfight-tactics", "win-boost")).toBe(102);
    expect(from("valorant", "placement-boost")).toBe(112);
    expect(from("valorant", "unrated-matches")).toBe(150);
    expect(from("valorant", "win-boost")).toBe(170);
  });
});
