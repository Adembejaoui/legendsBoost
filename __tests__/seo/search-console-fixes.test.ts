import { describe, expect, it } from "vitest";
import { blogSeo } from "@/lib/seo/blog-overrides";
import { OLD_SITE_REDIRECTS } from "@/lib/seo/old-site-redirects";
import { SHORT_SERVICE_PATHS } from "@/lib/seo/short-paths";

describe("Search Console fixes (2026-12-25)", () => {
  it("improves the article title only while the old one is saved", () => {
    const old = "Low LP Gains in LoL: Why It Happens and How to Fix It";
    const seo = blogSeo("en", "lol-low-lp-gains-mmr", old);
    expect(seo?.title).toContain("Losing More LP Than You Gain");
    expect(seo!.title.length).toBeLessThanOrEqual(60);
    expect(seo!.description.length).toBeLessThanOrEqual(158);
    expect(blogSeo("en", "lol-low-lp-gains-mmr", "Edited by an admin")).toBeUndefined();
    expect(blogSeo("ar", "lol-low-lp-gains-mmr", old)).toBeUndefined();
  });

  it("sends the old addresses that answered 404 to real pages, in one step", () => {
    const pages = Object.values(SHORT_SERVICE_PATHS);
    for (const from of ["/rank-boost-val", "/win-boost-val", "/unrated-matches-val", "/coaching"]) {
      expect(pages).toContain(OLD_SITE_REDIRECTS[from]);
    }
    expect(OLD_SITE_REDIRECTS["/booster-application"]).toBe("/become-a-booster");
  });
});
