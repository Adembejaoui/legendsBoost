/**
 * Addresses of the old WordPress site (legendsboost.com, sitemap read
 * 2026-12-04) and the page of this app that replaces each one. Once
 * legendsboost.com points to this app, every old link and search result
 * lands on the matching page with a permanent (301/308) redirect, so the
 * old pages' search ranking carries over. next.config.ts applies them.
 * Old addresses end with "/"; Next.js drops the slash first, then redirects.
 */
export const OLD_SITE_REDIRECTS: Record<string, string> = {
  // Service pages
  "/lol-boost": "/league-of-legends-rank-boost",
  "/lol-boost-net-wins": "/lol-net-win-boost",
  "/lol-placements-boost": "/lol-placement-boost",
  "/lol-normal-games-boosting": "/lol-normal-games-boost",
  // "Pay Per Games": a pro teammate per ranked game; the closest service is Net Win Boost (Solo or Duo).
  "/lol-play-with-high-elo-teammate": "/lol-net-win-boost",
  // /tft-rank-boost, /tft-win-boost and /tft-placements-boost are the TFT
  // pages' own addresses again (lib/seo/short-paths.ts, 2026-12-22).
  "/tft-placement-matchesl": "/tft-placements-boost",
  // Still known to Google but answering 404 (Search Console, 2026-12-25).
  "/rank-boost-val": "/valorant-rank-boost",
  "/win-boost-val": "/valorant-win-boost",
  "/unrated-matches-val": "/valorant-unrated-matches",
  "/coaching": "/lol-coaching",
  // Other pages
  "/privacy-policy-2": "/privacy",
  "/privacy-policy": "/privacy",
  "/terms-of-service": "/terms",
  "/reviews": "/about",
  "/booster-application": "/become-a-booster",
  "/user-dashboard": "/dashboard",
  "/password-reset": "/forgot-password",
  // Blog posts: same address under /blog (imported with the same slug).
  ...Object.fromEntries(
    [
      "league-of-legends-elo-system",
      "best-adc-league-of-legends-in-2026",
      "normal-games-boosting-enhance-your-gameplay-experience-with-legends-boost",
      "pay-per-game-boosting-flexible-and-tailored-boosting-with-legends-boost",
      "net-wins-boosting-guarantee-your-victory-with-legends-boost",
      "placement-matches-boosting-start-the-season-strong-with-legends-boost",
      "duo-queue-boosting-climb-the-ranks-together-with-legends-boost",
      "coaching-services-at-legends-boost-elevate-your-gameplay",
      "the-ultimate-league-of-legends-boosting-services-for-the-euw-server",
      "why-mmr-eloboost-stands-out-for-your-mmr-elo-boosting-needs",
      "the-best-league-of-legends-boosting-services-for-the-middle-east-server",
    ].map((slug) => [`/${slug}`, `/blog/${slug}`]),
  ),
};
