/**
 * Hand-written SEO title and description for specific pages, in the owner's
 * own wording (2026-12-09). They replace the generated ones for that language
 * only; other languages keep their translated defaults. The title is used as
 * is (no "| LegendsBoost" added). Keys: language, then the address without
 * the language prefix.
 */
type SeoText = { title: string; description: string };

const OVERRIDES: Record<string, Record<string, SeoText>> = {
  en: {
    // The home page owns "Safe League of Legends Boosting | Buy Cheap & Fast LoL Boost"
    // (messages Seo.homeTitle). Game pages aim at their own searches so the two never compete.
    "/games/league-of-legends": {
      title: "LoL Elo Boost: Rank, Win & Placement Boosting | LegendsBoost",
      description:
        "Climb in League of Legends with verified boosters: rank boost, net wins, placements, Arena, champion mastery and coaching. Solo or Duo, pause anytime.",
    },
    "/games/valorant": {
      title: "VALORANT Boost: Rank, Win & Unrated Boosting | LegendsBoost",
      description:
        "Reach your target VALORANT rank with verified boosters: rank boost, ranked wins, placements, unrated matches and coaching. Solo or Duo, pause anytime.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: Rank, Win & Double Up Boosting | LegendsBoost",
      description:
        "Climb the Teamfight Tactics ladder with verified boosters: rank boost, ranked wins, placements, Double Up and coaching. Secure payment, pause anytime.",
    },
  },
};

export function seoOverride(locale: string, path: string): SeoText | undefined {
  return OVERRIDES[locale]?.[path];
}
