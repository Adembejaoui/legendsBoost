/**
 * Short public addresses of service pages (client PDFs 2026-11-19). They are
 * the MAIN address of those pages: links, the sitemap and the canonical tag
 * use them, so search engines index one address per page. The long
 * /games/<game>/services/<service> address redirects here (301, client SEO
 * PDFs 2026-12-22). next.config.ts maps them with rewrites.
 * Safe for client, server and next.config.
 */
export const SHORT_SERVICE_PATHS: Record<string, string> = {
  "league-of-legends/rank-boost": "/league-of-legends-rank-boost",
  "league-of-legends/win-boost": "/lol-net-win-boost",
  "league-of-legends/placement-boost": "/lol-placement-boost",
  "league-of-legends/arena-boost": "/lol-arena-boost",
  "league-of-legends/champion-mastery": "/lol-champion-mastery-boost",
  "league-of-legends/normal-matches": "/lol-normal-games-boost",
  // 2026-12-02: new services.
  "league-of-legends/level-boost": "/lol-level-boost",
  "league-of-legends/coaching": "/lol-coaching",
  "valorant/coaching": "/valorant-coaching",
  "teamfight-tactics/coaching": "/tft-coaching",
  // Client SEO PDFs 2026-12-22: Valorant and TFT services get short addresses too.
  "valorant/rank-boost": "/valorant-rank-boost",
  "valorant/win-boost": "/valorant-win-boost",
  "valorant/placement-boost": "/valorant-placement-boost",
  "valorant/unrated-matches": "/valorant-unrated-matches",
  "teamfight-tactics/rank-boost": "/tft-rank-boost",
  "teamfight-tactics/win-boost": "/tft-win-boost",
  "teamfight-tactics/placement-boost": "/tft-placements-boost",
  "teamfight-tactics/double-up-boost": "/tft-double-up-boost",
};

/**
 * Short public addresses of the game pages (client SEO PDFs 2026-12-22),
 * the main address like SHORT_SERVICE_PATHS: next.config.ts rewrites them
 * to /games/<game> and sends the old /games/<game> address there (301).
 */
export const SHORT_GAME_PATHS: Record<string, string> = {
  "league-of-legends": "/league-of-legends",
  valorant: "/valorant",
  "teamfight-tactics": "/tft",
};

/** The address to link to for a game page (short when it has one). */
export function gamePath(gameSlug: string): string {
  return SHORT_GAME_PATHS[gameSlug] ?? `/games/${gameSlug}`;
}

/**
 * Old short addresses that moved (permanent redirect to the new one, so
 * links and search results keep working). Client PDF 2026-11-24.
 */
export const MOVED_SERVICE_PATHS: Record<string, string> = {
  "/lol-boosting": "/lol-net-win-boost",
  // Client PDF 2026-11-25: pages renamed.
  "/champion-mastery": "/lol-champion-mastery-boost",
  "/normal-games": "/lol-normal-games-boost",
};

/** The address to link to for a service page (short when it has one). */
export function servicePath(gameSlug: string, serviceSlug: string): string {
  return SHORT_SERVICE_PATHS[`${gameSlug}/${serviceSlug}`] ?? `/games/${gameSlug}/services/${serviceSlug}`;
}
