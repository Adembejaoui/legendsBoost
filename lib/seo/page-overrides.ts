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
    "/games/league-of-legends": {
      title: "Safe League of Legends Boosting | Buy Cheap & Fast LoL Boost",
      description:
        "At LegendsBoost, we provide a safe League of Legends boosting service designed to help players climb the ranked ladder quickly and safely.",
    },
  },
};

export function seoOverride(locale: string, path: string): SeoText | undefined {
  return OVERRIDES[locale]?.[path];
}
