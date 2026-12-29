import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site/url";
import { getGames } from "@/lib/games";
import { gameServices } from "@/lib/catalog/game-services";
import { routing } from "@/i18n/routing";
import { localizedPath } from "@/lib/i18n/alternates";
import { sitemapPosts } from "@/lib/blog/service";
import { logger } from "@/lib/logger";
import { gamePath, servicePath } from "@/lib/seo/short-paths";

/** Rebuilt at most once an hour (new blog posts). */
export const revalidate = 3600;

/**
 * Public storefront pages (home, games, each game and service page) and the
 * blog, each with its address in every language.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const url = (path: string) => new URL(path, base).toString();
  // Every language version is its own entry, each listing all versions plus
  // x-default (the English address), as Google asks for hreflang sitemaps.
  // No lastModified: a "changed now" date on every fetch teaches Google to
  // ignore dates, including the real ones of blog posts.
  const page = (path: string, changeFrequency: "weekly" | "daily", priority: number): MetadataRoute.Sitemap => {
    const languages = {
      ...Object.fromEntries(routing.locales.map((l) => [l, url(localizedPath(path, l))])),
      "x-default": url(path),
    };
    return routing.locales.map((l) => ({ url: url(localizedPath(path, l)), changeFrequency, priority, alternates: { languages } }));
  };

  const storefront = [
    page("/", "weekly", 1),
    page("/games", "weekly", 0.8),
    ...getGames().map((g) => page(gamePath(g.slug), "weekly", 0.7)),
    // The main address of each service page (short one when it has one).
    ...gameServices.filter((s) => s.visibility !== "hidden").map((s) => page(servicePath(s.gameSlug, s.serviceSlug), "weekly", 0.7)),
    page("/blog", "daily", 0.6),
    page("/about", "weekly", 0.4),
    page("/become-a-booster", "weekly", 0.4),
    page("/become-an-affiliate", "weekly", 0.4),
  ].flat();

  let posts: Awaited<ReturnType<typeof sitemapPosts>> = [];
  try {
    posts = await sitemapPosts();
  } catch (e) {
    // Database unreachable (e.g. at build time): the storefront is still listed.
    logger.warn("Sitemap without blog posts", { error: e instanceof Error ? e.name : "unknown" });
  }
  const groups = new Map<string, typeof posts>();
  for (const p of posts) groups.set(p.translationGroup, [...(groups.get(p.translationGroup) ?? []), p]);
  /** Every translation of a post, plus x-default: the English one, else the first. */
  const postLanguages = (versions: typeof posts) => {
    const languages: Record<string, string> = Object.fromEntries(versions.map((v) => [v.locale, url(localizedPath(`/blog/${v.slug}`, v.locale))]));
    const fallback = versions.find((v) => v.locale === routing.defaultLocale) ?? versions[0];
    if (fallback) languages["x-default"] = languages[fallback.locale];
    return languages;
  };
  const blog = posts.map((p) => ({
    url: url(localizedPath(`/blog/${p.slug}`, p.locale)),
    lastModified: p.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.5,
    alternates: { languages: postLanguages(groups.get(p.translationGroup) ?? []) },
  }));

  return [...storefront, ...blog];
}
