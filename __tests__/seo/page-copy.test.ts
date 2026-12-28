/**
 * Page texts from the client's SEO PDFs (lib/seo/english-copy.ts,
 * german-copy.ts, french-copy.ts, spanish-copy.ts, swedish-copy.ts,
 * norwegian-copy.ts, arabic-copy.ts, italian-copy.ts, polish-copy.ts and
 * russian-copy.ts): every page with a PDF has its own copy, the intro lands in the right place, and "verified"
 * is gone from those pages.
 */
import { describe, expect, it } from "vitest";
import { applyIntro, copyPrice, gameCopy, serviceCopy, sharedCopy, withPrice } from "@/lib/seo/english-copy";
import { gameSeo, serviceSeo } from "@/lib/content/seoContent";
import { faqAC } from "@/lib/content/faqAC";
import { gameServices } from "@/lib/catalog/game-services";
import { gameCatalogText } from "@/lib/i18n/catalog";
import { seoOverride } from "@/lib/seo/page-overrides";
import { pageMetadata } from "@/lib/seo/metadata";

const VERIFIED = /\bverified\b|verifizierte|geprüfte[nr]? (?:Coach|Booster|Spieler)|vérifiée?s?(?!\p{L})|verificad[oa]s?|verifierade?\b|verifierat|granskad coach|verifiserte?\b|(?:godkjent|kontrollert) coach|موثّ?ق|موثوق(?!ة)|verificat[oaie](?!\p{L})|zweryfikowan|проверенн(?:ый|ым|ого|ые|ых|ыми) (?:тренер|бустер|игрок)/iu;

describe("page copy from the SEO PDFs", () => {
  for (const locale of ["en", "de", "fr", "es", "sv", "nb", "ar", "it", "pl", "ru"]) {
    it(`${locale}: every service page has a title, a description and no "verified"`, () => {
      for (const { gameSlug, serviceSlug, title, description } of gameServices.filter((s) => s.visibility !== "hidden")) {
        const key = `${gameSlug}:${serviceSlug}`;
        const ct = gameCatalogText(locale, gameSlug, serviceSlug);
        const copy = serviceCopy(locale, gameSlug, serviceSlug);
        expect(copy?.title, key).toMatch(/\| LegendsBoost$/);
        expect(copy?.description, key).toBeTruthy();
        const texts = [
          ...Object.values(sharedCopy(locale, gameSlug, serviceSlug)!),
          ...applyIntro(serviceSeo[key].paragraphs.map((p) => ct(p)), copy),
          ...(copy?.faq ?? (faqAC[key] ?? []).map((f) => ({ answer: ct(f.answer) }))).map((f) => f.answer),
          copy!.title!, copy!.description!, copy!.lead ?? "", ct(title), ct(description),
        ];
        expect(texts.filter((t) => VERIFIED.test(t)), key).toEqual([]);
      }
    });

    it(`${locale}: the game pages have no "verified"`, () => {
      for (const game of Object.keys(gameSeo)) {
        const ct = gameCatalogText(locale, game, null);
        const copy = gameCopy(locale, game);
        const description = copy?.description ?? seoOverride(locale, `/games/${game}`)!.description;
        const texts = [copy?.heading ?? ct(gameSeo[game].heading), description, ...applyIntro(gameSeo[game].paragraphs.map((p) => ct(p)), copy)];
        expect(texts.filter((t) => VERIFIED.test(t)), game).toEqual([]);
      }
    });
  }

  for (const locale of ["pl", "ru"]) {
    it(`${locale}: every page has its own texts, so nothing falls back to English`, () => {
      const alphabet = locale === "pl" ? /[ąćęłńóśźż]/i : /[а-я]/i;
      const services = gameServices.filter((s) => s.visibility !== "hidden");
      expect(services).toHaveLength(18);
      for (const { gameSlug, serviceSlug } of services) {
        const key = `${gameSlug}:${serviceSlug}`;
        const copy = serviceCopy(locale, gameSlug, serviceSlug)!;
        expect(copy.description, key).toContain("{price}");
        expect(copy.steps, key).toHaveLength(4);
        // Normal Games has a fifth question since 2026-12-28: playing Duo with the booster.
        expect(copy.faq, key).toHaveLength(key === "league-of-legends:normal-matches" ? 5 : 4);
        expect(copy.included!.length, key).toBeGreaterThanOrEqual(3);
        expect(copy.intro!.mode, key).toBe("replace");
        const texts = [copy.h1!, copy.lead!, ...copy.intro!.paragraphs, ...copy.included!, ...copy.steps!, ...copy.faq!.flatMap((f) => [f.question, f.answer])];
        const english = [...serviceSeo[key].paragraphs, ...(faqAC[key] ?? []).flatMap((f) => [f.question, f.answer])];
        expect(texts.filter((t) => english.includes(t)), key).toEqual([]);
        expect(texts.join(" "), key).toMatch(alphabet);
      }
      for (const game of Object.keys(gameSeo)) {
        const copy = gameCopy(locale, game)!;
        expect(copy.faq, game).toHaveLength(5);
        expect(copy.title, game).toMatch(/\| LegendsBoost$/);
        expect([copy.description!, copy.lead!, copy.heading!, ...copy.intro!.paragraphs].join(" "), game).toMatch(alphabet);
      }
    });
  }

  it('English names the coach per game, never "vetted coach"', () => {
    for (const { gameSlug, serviceSlug, description } of gameServices) {
      const texts = [description, ...(serviceSeo[`${gameSlug}:${serviceSlug}`]?.paragraphs ?? []), ...(faqAC[`${gameSlug}:${serviceSlug}`] ?? []).map((f) => f.answer)];
      for (const slug of [serviceSlug, null]) for (const text of texts) expect(gameCatalogText("en", gameSlug, slug)(text), gameSlug).not.toMatch(/vetted coach/i);
    }
    for (const game of Object.keys(gameSeo)) for (const p of gameSeo[game].paragraphs) expect(gameCatalogText("en", game, null)(p), game).not.toMatch(/vetted coach/i);
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("en", "teamfight-tactics", "coaching")(text)).toContain("a Challenger coach");
    expect(gameCatalogText("en", "valorant", "coaching")(text)).toContain("a high-rank coach");
  });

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

  it("Swedish coaching names the coach per game", () => {
    const text = "Live 1-on-1 coaching hours with a vetted coach.";
    expect(gameCatalogText("sv", "league-of-legends", "coaching")(text)).toContain("en Challenger-coach");
    expect(gameCatalogText("sv", "valorant", null)(text)).toContain("en coach med hög rank");
  });

  it("puts the intro where the PDF asks", () => {
    const base = ["Eins. Zwei.", "Drei."];
    const intro = (mode: "replace-sentence" | "after-sentence", last?: string) => applyIntro(base, { intro: { mode, paragraphs: ["Neu."], last } });
    expect(intro("replace-sentence")).toEqual(["Neu. Zwei.", "Drei."]);
    expect(intro("after-sentence", "Ende.")).toEqual(["Eins. Neu. Zwei.", "Drei.", "Ende."]);
  });

  it("drops the price sentence without a price, and keeps long descriptions whole", () => {
    expect(withPrice("Ab Level 30. Ab {price}.", null)).toBe("Ab Level 30.");
    expect(withPrice("LoL Rank Boost od {price}. Tekst.", null)).toBe("LoL Rank Boost. Tekst.");
    expect(withPrice("LoL Rank Boost от {price}. Текст.", null)).toBe("LoL Rank Boost. Текст.");
    expect(withPrice("LoL Rank Boost ابتداءً من {price}. نص.", null)).toBe("LoL Rank Boost. نص.");
    expect(withPrice("LoL Rank Boost da {price}. Testo.", null)).toBe("LoL Rank Boost. Testo.");
    expect(withPrice("LoL Rank Boost fra {price}. Tekst.", null)).toBe("LoL Rank Boost. Tekst.");
    expect(withPrice("LoL Rank Boost från {price}. Text.", null)).toBe("LoL Rank Boost. Text.");
    expect(withPrice("LoL Rank Boost desde {price}. Texto.", null)).toBe("LoL Rank Boost. Texto.");
    expect(withPrice("LoL Rank Boost dès {price}. Texte.", null)).toBe("LoL Rank Boost. Texte.");
    expect(withPrice("Text. From {price}.", "$5")).toBe("Text. From $5.");
    const usd = { amount: 477, currency: "USD" };
    expect([copyPrice(usd, "pl"), copyPrice(usd, "ru")].map((p) => p.replace(/\s/g, " "))).toEqual(["4,77 USD", "4,77 USD"]);
    const description = "Wort ".repeat(40).trim();
    expect(pageMetadata({ title: "t", description, path: "/", locale: "de", fullDescription: true }).description).toBe(description);
  });
});
