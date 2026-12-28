/**
 * Normal Games Boost: the customer orders games (every game played counts)
 * or wins (only games won count). Client price file 2026-12-28: a game
 * costs EUR 1.50 and a win EUR 1.80, so a win costs 20% more. The engine applies this to the per-unit line only.
 * Orders without the field (older orders, API clients) count as games.
 * Changing a value here changes NEW quotes only: every order keeps the
 * price snapshot it was paid with.
 */
export const COUNT_TYPE_FIELD = "countType";

/** Surcharge on the per-unit line, in basis points (1% = 100 bps). */
export const COUNT_TYPE_ADJUST_BPS: Record<string, number> = {
  games: 0,
  wins: 2000,
};
