/**
 * Search title and description of blog articles, improved from Search Console
 * data. Articles live in the database; an entry here applies only while the
 * article still has the old title (`replaces`), so a new title saved in the
 * admin blog editor always wins.
 */
type BlogSeo = { replaces: string; title: string; description: string };

const BLOG_SEO: Record<string, BlogSeo> = {
  // 2026-12-25: 782 views at position 8 and no clicks in 16 days. People search
  // "why do I lose more LP than I gain" and "how to fix LP gains".
  "en/lol-low-lp-gains-mmr": {
    replaces: "Low LP Gains in LoL: Why It Happens and How to Fix It",
    title: "Losing More LP Than You Gain in LoL? Why and How to Fix It",
    description: "Why do you lose more LP than you gain in League of Legends? See how hidden MMR sets your LP per win, and what to do to fix low LP gains.",
  },
};

export function blogSeo(locale: string, slug: string, savedTitle: string | null): BlogSeo | undefined {
  const entry = BLOG_SEO[`${locale}/${slug}`];
  return entry && entry.replaces === savedTitle ? entry : undefined;
}
