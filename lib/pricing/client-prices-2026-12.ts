/**
 * Client price files of 2026-12-28 ("Price Files.zip", 10 PDFs), in EURO
 * cents. Applied through the normal admin path by
 * scripts/apply-client-prices-2026-12.ts (new ServicePrice version + audit
 * row); after that, Admin > Finance > Pricing is the place to change them.
 *
 * Like market-prices.ts, this module is never read by the running app: the
 * server always prices from the stored ServicePrice row. The services are
 * stored in EUR, so a customer paying in euros pays exactly these amounts and
 * other currencies are converted at the daily rate (lib/currency/rates.ts).
 *
 *  - Per-unit prices by the current rank: "<tier>" for every division of a
 *    tier, "<tier>:<division>" where divisions differ ("diamond:iv").
 *  - unitAmount is the price when the current rank is empty: Unranked
 *    (placements), and the fallback for any rank not listed.
 *  - Grandmaster prices in the files are not used: the site's highest LoL /
 *    TFT rank is Master (client decision 2026-12-28).
 *  - Arena "Platinum" is the fifth Arena rank (id "gladiator", shown as
 *    Platinum since 2026-12-28).
 *  - Extras and boost modes keep the prices of the version they replace;
 *    Normal Games gets Solo and Duo at the same price (Duo added 2026-12-28).
 *  - Normal Games: EUR 1.50 per game; a win is +20% (EUR 1.80), set in
 *    lib/pricing/count-type.ts.
 */
import type { ServicePriceInput } from "./price-config";

export const CLIENT_PRICE_CURRENCY = "EUR";
export const CLIENT_PRICE_NOTE = "Client price files 2026-12-28 (EUR)";

export interface ClientPriceSpec {
  unitFieldKey: string;
  unitAmount: number;
  stepAmounts?: Record<string, number>;
  /** Boost modes to price (fixed 0) when the version replaced has none. */
  modes?: string[];
}

/** LoL / TFT ranked divisions: IV, III, II, I. */
const lolPair = (tier: string, low: number, high: number) => ({
  [`${tier}:iv`]: low,
  [`${tier}:iii`]: low,
  [`${tier}:ii`]: high,
  [`${tier}:i`]: high,
});
/** VALORANT divisions: 1, 2, 3. */
const valorant = (tier: string, d1: number, d2: number, d3: number) => ({ [`${tier}:1`]: d1, [`${tier}:2`]: d2, [`${tier}:3`]: d3 });

/** LoL Net Win and TFT Win Boost: price per (net) win. */
const NET_WIN = {
  iron: 102,
  bronze: 110,
  ...lolPair("silver", 120, 165),
  ...lolPair("gold", 199, 265),
  ...lolPair("platinum", 345, 391),
  ...lolPair("emerald", 415, 445),
  "diamond:iv": 460,
  "diamond:iii": 690,
  "diamond:ii": 865,
  "diamond:i": 998,
  master: 1900,
};

/** LoL and TFT Placements: price per placement game; Unranked = unitAmount. */
const PLACEMENT = {
  iron: 100,
  bronze: 100,
  silver: 170,
  gold: 219,
  platinum: 270,
  emerald: 280,
  "diamond:iv": 360,
  "diamond:iii": 380,
  "diamond:ii": 400,
  "diamond:i": 500,
  master: 525,
};
const PLACEMENT_UNRANKED = 180;

/** LoL Level Boost: price of the step that reaches a level (2-10 EUR 2, 11-20 EUR 4, 21-30 EUR 6), keyed by the level it starts at. */
const LEVEL_STEPS = Object.fromEntries(
  Array.from({ length: 29 }, (_, i) => i + 1).map((from) => [String(from), from < 10 ? 200 : from < 20 ? 400 : 600])
);

export const CLIENT_PRICE_SPECS: Record<string, ClientPriceSpec> = {
  "league-of-legends:win-boost": { unitFieldKey: "wins", unitAmount: 102, stepAmounts: NET_WIN },
  "league-of-legends:placement-boost": { unitFieldKey: "placementsRemaining", unitAmount: PLACEMENT_UNRANKED, stepAmounts: PLACEMENT },
  "league-of-legends:arena-boost": {
    unitFieldKey: "arenaWins",
    unitAmount: 155,
    stepAmounts: { wood: 155, bronze: 225, silver: 279, gold: 295, gladiator: 345 },
  },
  "league-of-legends:normal-matches": { unitFieldKey: "matches", unitAmount: 150, modes: ["solo", "duo"] },
  "league-of-legends:level-boost": { unitFieldKey: "range:currentAccountLevel:targetAccountLevel", unitAmount: 200, stepAmounts: LEVEL_STEPS },
  "teamfight-tactics:win-boost": { unitFieldKey: "wins", unitAmount: 102, stepAmounts: NET_WIN },
  "teamfight-tactics:placement-boost": { unitFieldKey: "placementsRemaining", unitAmount: PLACEMENT_UNRANKED, stepAmounts: PLACEMENT },
  "valorant:win-boost": {
    unitFieldKey: "wins",
    unitAmount: 170,
    stepAmounts: {
      iron: 170,
      bronze: 190,
      silver: 225,
      gold: 280,
      ...valorant("platinum", 375, 395, 470),
      ...valorant("diamond", 535, 625, 680),
      ...valorant("ascendant", 735, 812, 865),
      ...valorant("immortal", 1112, 1328, 1478),
      radiant: 2735,
    },
  },
  "valorant:placement-boost": {
    unitFieldKey: "placementsRemaining",
    unitAmount: 155,
    stepAmounts: {
      iron: 112,
      bronze: 135,
      silver: 170,
      gold: 190,
      platinum: 213,
      ...valorant("diamond", 299, 321, 340),
      ...valorant("ascendant", 352, 365, 370),
      ...valorant("immortal", 453, 690, 858),
      radiant: 1220,
    },
  },
  "valorant:unrated-matches": { unitFieldKey: "matches", unitAmount: 150 },
};

/** The previous version's extras and modes, needed to keep them. */
export interface PreviousPrice {
  currency: string;
  optionPricing: ServicePriceInput["optionPricing"];
  modePricing: ServicePriceInput["modePricing"];
}

/**
 * The new price for one service. Extras and modes come from the version it
 * replaces; percentages are kept as they are, and a fixed amount must be 0
 * (a non-zero fixed amount would be in the old currency, so it is refused
 * rather than guessed).
 */
export function buildClientPriceInput(gameSlug: string, serviceSlug: string, previous: PreviousPrice | null): ServicePriceInput {
  const spec = CLIENT_PRICE_SPECS[`${gameSlug}:${serviceSlug}`];
  if (!spec) throw new Error(`No client price for ${gameSlug}:${serviceSlug}`);
  const keepAdjustments = (m: ServicePriceInput["optionPricing"], what: string) => {
    for (const [id, a] of Object.entries(m)) {
      if (a.type === "fixed" && a.amount !== 0 && previous?.currency !== CLIENT_PRICE_CURRENCY) {
        throw new Error(`${gameSlug}:${serviceSlug}: ${what} "${id}" has a fixed ${previous?.currency} amount; set it in the admin first.`);
      }
    }
    return { ...m };
  };
  const modePricing = keepAdjustments(previous?.modePricing ?? {}, "mode");
  for (const mode of spec.modes ?? []) modePricing[mode] ??= { type: "fixed", amount: 0 };
  return {
    gameSlug,
    serviceSlug,
    currency: CLIENT_PRICE_CURRENCY,
    pricingModel: "PER_UNIT",
    baseAmount: 0,
    unitFieldKey: spec.unitFieldKey,
    unitAmount: spec.unitAmount,
    ...(spec.stepAmounts ? { stepAmounts: spec.stepAmounts } : {}),
    optionPricing: keepAdjustments(previous?.optionPricing ?? {}, "extra"),
    modePricing,
    note: CLIENT_PRICE_NOTE,
  };
}
