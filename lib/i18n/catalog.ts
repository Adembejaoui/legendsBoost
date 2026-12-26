import { useLocale } from "next-intl";
import { catalogFr } from "@/lib/i18n/catalog/fr";
import { catalogEs } from "@/lib/i18n/catalog/es";
import { catalogDe } from "@/lib/i18n/catalog/de";
import { catalogAr } from "@/lib/i18n/catalog/ar";
import { catalogIt } from "@/lib/i18n/catalog/it";
import { catalogSv } from "@/lib/i18n/catalog/sv";
import { catalogNb } from "@/lib/i18n/catalog/nb";
import { catalogPl } from "@/lib/i18n/catalog/pl";
import { catalogRu } from "@/lib/i18n/catalog/ru";
import { getDivision, getTier } from "@/lib/catalog/rank-systems";
import type { RankSelection } from "@/types/catalog";

/**
 * Catalog data (games, services, order-form fields, extras, FAQs) is written
 * in English in lib/catalog and lib/config. Other languages translate it by
 * the English text (lib/i18n/catalog/<code>.ts); a text without a
 * translation stays in English. Only what is SHOWN is translated: saved
 * values (option values, slugs, keys) never change.
 */
export const CATALOG_DICTIONARIES: Record<string, Record<string, string>> = { fr: catalogFr, es: catalogEs, de: catalogDe, it: catalogIt, sv: catalogSv, nb: catalogNb, pl: catalogPl, ru: catalogRu, ar: catalogAr };
const DICTIONARIES = CATALOG_DICTIONARIES;

export type CatalogText = (english: string | undefined | null) => string;

export function catalogText(locale: string): CatalogText {
  const dict = DICTIONARIES[locale];
  return (s) => (s ? (dict?.[s] ?? s) : "");
}

/**
 * Texts every game shares that the client PDFs word per game (German,
 * French, Spanish, Swedish, Norwegian, Arabic and Italian SEO PDFs 2026-12-25): the catalog has the VALORANT words, League of
 * Legends and TFT say "Challenger", and the French VALORANT game page says
 * "coach expérimenté".
 */
const COACH_WORDS: Record<string, { catalog: string; challenger: string; valorant?: string; valorantHub?: string }> = {
  // Client list 2026-12-26: no "vetted coach" on the English pages.
  en: { catalog: "vetted coach", challenger: "Challenger coach", valorant: "high-rank coach" },
  de: { catalog: "Coach mit hohem Rang", challenger: "Challenger-Coach" },
  fr: { catalog: "coach de haut rang", challenger: "coach Challenger", valorantHub: "coach expérimenté" },
  es: { catalog: "coach de rango alto", challenger: "coach Challenger" },
  sv: { catalog: "coach med hög rank", challenger: "Challenger-coach" },
  nb: { catalog: "coach med høy rank", challenger: "Challenger-coach" },
  pl: { catalog: "z wysoką rangą", challenger: "Challenger" },
  ru: { catalog: "с высоким рангом", challenger: "Challenger" },
  ar: { catalog: "مدرب برتبة عالية", challenger: "مدرب Challenger" },
  it: { catalog: "coach di alto rango", challenger: "coach Challenger" },
};

/** catalogText for the page of one game, or of one of its services. */
export function gameCatalogText(locale: string, gameSlug: string, serviceSlug: string | null): CatalogText {
  const ct = catalogText(locale);
  const words = COACH_WORDS[locale];
  if (!words) return ct;
  const coach = gameSlug !== "valorant" ? words.challenger : ((serviceSlug ? undefined : words.valorantHub) ?? words.valorant);
  return coach ? (s) => ct(s).replaceAll(words.catalog, coach) : ct;
}

/** Client and server components (not async ones: use catalogText(await getLocale())). */
export function useCatalogText(): CatalogText {
  return catalogText(useLocale());
}

/** "Gold II" in the visitor's language ("Or II"). */
export function rankLabel(ct: CatalogText, rankSystemId: string | undefined, selection: RankSelection | null | undefined, notSelected = "—"): string {
  if (!rankSystemId || !selection) return notSelected;
  const tier = getTier(rankSystemId, selection.tierId);
  const division = selection.divisionId ? getDivision(rankSystemId, selection.tierId, selection.divisionId) : undefined;
  return [tier ? ct(tier.name) : selection.tierId, division?.label].filter(Boolean).join(" ");
}

type Field = { label: string; description?: string; group?: string; unit?: string; optionLabel?: string; options?: { label: string; value: string; description?: string }[] };

/** A copy of an order-form field with its shown texts translated. */
export function localizeField<F extends Field>(f: F, ct: CatalogText): F {
  return {
    ...f,
    label: ct(f.label),
    ...(f.description !== undefined ? { description: ct(f.description) } : {}),
    ...(f.group !== undefined ? { group: ct(f.group) } : {}),
    ...(f.unit !== undefined ? { unit: ct(f.unit) } : {}),
    ...(f.optionLabel !== undefined ? { optionLabel: ct(f.optionLabel) } : {}),
    ...(f.options ? { options: f.options.map((o) => ({ ...o, label: ct(o.label), ...(o.description !== undefined ? { description: ct(o.description) } : {}) })) } : {}),
  };
}
