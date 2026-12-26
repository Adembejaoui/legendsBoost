import type { Metadata } from "next";
import { languageAlternates } from "@/lib/i18n/alternates";

/** Search results show about 155-160 characters of a description. */
export const DESCRIPTION_MAX = 158;

/** Shorten at a word boundary so the description is never cut mid-word in results. */
export function clipDescription(text: string, max = DESCRIPTION_MAX): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:—-]+$/, "")}…`;
}

const OG_LOCALE: Record<string, string> = { en: "en_US", fr: "fr_FR", de: "de_DE", es: "es_ES", it: "it_IT", sv: "sv_SE", nb: "nb_NO", pl: "pl_PL", ru: "ru_RU", ar: "ar_AR" };
export const DEFAULT_OG_IMAGE = "/images/og.jpg";

/**
 * Metadata of a public, indexable page (SEO pass 2026-12-03): title,
 * description (clipped for results), canonical + hreflang, and Open Graph /
 * X cards that carry the page's own title, description and image instead of
 * the site-wide defaults.
 */
export function pageMetadata(p: {
  title: string;
  description: string;
  /** Path without the language prefix ("/games/valorant"). */
  path: string;
  locale: string;
  image?: string;
  type?: "website" | "article";
  /** Absolute title: the layout template must not change it. */
  absoluteTitle?: boolean;
  /** Written by hand for this page (client SEO PDFs): keep every word, also past DESCRIPTION_MAX. */
  fullDescription?: boolean;
}): Metadata {
  const description = p.fullDescription ? p.description : clipDescription(p.description);
  const alternates = languageAlternates(p.path, p.locale);
  const image = p.image ?? DEFAULT_OG_IMAGE;
  return {
    title: p.absoluteTitle ? { absolute: p.title } : p.title,
    description,
    alternates,
    openGraph: {
      type: p.type ?? "website",
      siteName: "LegendsBoost",
      title: p.title,
      description,
      url: alternates.canonical,
      locale: OG_LOCALE[p.locale] ?? "en_US",
      images: [{ url: image }],
    },
    twitter: { card: "summary_large_image", title: p.title, description, images: [image] },
  };
}
