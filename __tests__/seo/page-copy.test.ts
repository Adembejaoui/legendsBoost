/**
 * Page texts from the client's SEO PDFs (lib/seo/english-copy.ts,
 * german-copy.ts, french-copy.ts, spanish-copy.ts, swedish-copy.ts,
 * norwegian-copy.ts, arabic-copy.ts and italian-copy.ts): every page with a PDF has its own copy, the intro lands in the right place, and "verified"
 * is gone from those pages.
 */
import { describe, expect, it } from "vitest";
import { applyIntro, gameCopy, serviceCopy, sharedCopy, withPrice } from "@/lib/seo/english-copy";
import { gameSeo, serviceSeo } from "@/lib/content/seoContent";
import { faqAC } from "@/lib/content/faqAC";
import { gameServices } from "@/lib/catalog/game-services";
import { gameCatalogText } from "@/lib/i18n/catalog";
import { seoOverride } from "@/lib/seo/page-overrides";
import { pageMetadata } from "@/lib/seo/metadata";

const VERIFIED = /\bverified\b|verifizierte|geprüfte[nr]? (?:Coach|Booster|Spieler)|vérifiée?s?(?!\p{L})|verificad[oa]s?|verifierade?\b|verifierat|granskad coach|verifiserte?\b|(?:godkjent|kontrollert) coach|موثّ?ق|موثوق(?!ة)|verificat[oaie](?!\p{L})/iu;

/** Swedish PDFs 119, 125, 128, 130 and 134 are not delivered yet. */
const NO_PDF: Record<string, string[]> = {
  sv: ["valorant", "league-of-legends:level-boost", "league-of-legends:arena-boost", "league-of-legends:coaching", "valorant:unrated-matches"],
};

describe("page copy from the SEO PDFs", () => {
  for (const locale of ["en", "de", "fr", "es", "sv", "nb", "ar", "it"]) {
    it(`${locale}: every service page has a title, a description and no "verified"`, () => {
      for (const { gameSlug, serviceSlug, title, description } of gameServices.filter((s) => s.visibility !== "hidden")) {
        const key = `${gameSlug}:${serviceSlug}`;
        if (NO_PDF[locale]?.includes(key)) continue;
        const ct = gameCatalogText(locale, gameSlug, serviceSlug);
        const copy = serviceCopy(locale, gameSlug, serviceSlug);
        expect(copy?.title, key).toMatch(/\| LegendsBoost$/);
        expect(copy?.description, key).toBeTruthy();
        const texts = [
          ...Object.values(sharedCopy(locale, gameSlug, serviceSlug)!),
          ...applyIntro(serviceSeo[key].paragraphs.map((p) => ct(p)), copy),
          ...(faqAC[key] ?? []).map((f) => ct(f.answer)),
          copy!.title!, copy!.description!, copy!.lead ?? "", ct(title), ct(description),
        ];
        expect(texts.filter((t) => VERIFIED.test(t)), key).toEqual([]);
      }
    });

    it(`${locale}: the game pages have no "verified"`, () => {
      for (const game of Object.keys(gameSeo)) {
        if (NO_PDF[locale]?.includes(game)) continue;
        const ct = gameCatalogText(locale, game, null);
        const copy = gameCopy(locale, game);
        const description = copy?.description ?? seoOverride(locale, `/games/${game}`)!.description;
        const texts = [copy?.heading ?? ct(gameSeo[game].heading), description, ...applyIntro(gameSeo[game].paragraphs.map((p) => ct(p)), copy)];
        expect(texts.filter((t) => VERIFIED.test(t)), game).toEqual([]);
      }
    });
  }

  it("German coaching names the coach per game", () => {
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("de", "league-of-legends", "coaching")(text)).toContain("einem Challenger-Coach");
    expect(gameCatalogText("de", "valorant", "coaching")(text)).toContain("einem Coach mit hohem Rang");
  });

  it("French coaching names the coach per page", () => {
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("fr", "teamfight-tactics", null)(text)).toContain("un coach Challenger");
    expect(gameCatalogText("fr", "valorant", "coaching")(text)).toContain("un coach de haut rang");
    expect(gameCatalogText("fr", "valorant", null)(text)).toContain("un coach expérimenté");
  });

  it("Spanish coaching names the coach per game", () => {
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("es", "league-of-legends", "coaching")(text)).toContain("un coach Challenger");
    expect(gameCatalogText("es", "valorant", null)(text)).toContain("un coach de rango alto");
  });

  it("Norwegian coaching names the coach per game", () => {
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("nb", "league-of-legends", "coaching")(text)).toContain("en Challenger-coach");
    expect(gameCatalogText("nb", "valorant", null)(text)).toContain("en coach med høy rank");
  });

  it("Arabic coaching names the coach per game", () => {
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("ar", "teamfight-tactics", "coaching")(text)).toContain("مدرب Challenger");
    expect(gameCatalogText("ar", "valorant", null)(text)).toContain("مدرب برتبة عالية");
  });

  it("Italian coaching names the coach per game", () => {
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("it", "league-of-legends", "coaching")(text)).toContain("un coach Challenger");
    expect(gameCatalogText("it", "valorant", null)(text)).toContain("un coach di alto rango");
  });

  it("Swedish pages without a PDF keep their old texts", () => {
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("sv", "teamfight-tactics", "coaching")(text)).toContain("en Challenger-coach");
    expect(gameCatalogText("sv", "valorant", "coaching")(text)).toContain("en coach med hög rank");
    expect(gameCatalogText("sv", "league-of-legends", "coaching")(text)).toContain("en granskad coach");
    for (const key of NO_PDF.sv) {
      const [game, service = null] = key.split(":");
      expect(sharedCopy("sv", game, service), key).toBeNull();
      expect(service ? serviceCopy("sv", game, service) : gameCopy("sv", game), key).toBeNull();
    }
  });

  it("puts the intro where the PDF asks", () => {
    const base = ["Eins. Zwei.", "Drei."];
    const intro = (mode: "replace-sentence" | "after-sentence", last?: string) => applyIntro(base, { intro: { mode, paragraphs: ["Neu."], last } });
    expect(intro("replace-sentence")).toEqual(["Neu. Zwei.", "Drei."]);
    expect(intro("after-sentence", "Ende.")).toEqual(["Eins. Neu. Zwei.", "Drei.", "Ende."]);
  });

  it("drops the price sentence without a price, and keeps long descriptions whole", () => {
    expect(withPrice("Ab Level 30. Ab {price}.", null)).toBe("Ab Level 30.");
    expect(withPrice("LoL Rank Boost ابتداءً من {price}. نص.", null)).toBe("LoL Rank Boost. نص.");
    expect(withPrice("LoL Rank Boost da {price}. Testo.", null)).toBe("LoL Rank Boost. Testo.");
    expect(withPrice("LoL Rank Boost fra {price}. Tekst.", null)).toBe("LoL Rank Boost. Tekst.");
    expect(withPrice("LoL Rank Boost från {price}. Text.", null)).toBe("LoL Rank Boost. Text.");
    expect(withPrice("LoL Rank Boost desde {price}. Texto.", null)).toBe("LoL Rank Boost. Texto.");
    expect(withPrice("LoL Rank Boost dès {price}. Texte.", null)).toBe("LoL Rank Boost. Texte.");
    expect(withPrice("Text. From {price}.", "$5")).toBe("Text. From $5.");
    const description = "Wort ".repeat(40).trim();
    expect(pageMetadata({ title: "t", description, path: "/", locale: "de", fullDescription: true }).description).toBe(description);
  });
});
