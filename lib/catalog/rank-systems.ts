import type { RankDivision, RankSelection, RankSystem, RankTier } from '@/types/catalog'

const lolDivisions: RankDivision[] = [
  { id: 'iv', label: 'IV' },
  { id: 'iii', label: 'III' },
  { id: 'ii', label: 'II' },
  { id: 'i', label: 'I' },
]

// Lowest first, like lolDivisions (IV -> I). In VALORANT, 1 is the lowest
// division and 3 the highest (Iron 1 -> Iron 3 -> Bronze 1). rankScore and the
// pricing ladder both read divisions in array order.
const valorantDivisions: RankDivision[] = [
  { id: '1', label: '1' },
  { id: '2', label: '2' },
  { id: '3', label: '3' },
]

function tier(id: string, name: string, order: number, divisions?: RankDivision[], iconSrc?: string): RankTier {
  return {
    id,
    name,
    order,
    iconSrc: iconSrc ?? `/images/ranks/${id}.png`,
    divisions,
  }
}

export const rankSystems: RankSystem[] = [
  {
    id: 'lol-ranked',
    gameSlug: 'league-of-legends',
    name: 'League of Legends Ranked',
    tiers: [
      tier('iron', 'Iron', 1, lolDivisions, '/images/ranks/lol-rank-images/iron.webp'),
      tier('bronze', 'Bronze', 2, lolDivisions, '/images/ranks/lol-rank-images/bronze.webp'),
      tier('silver', 'Silver', 3, lolDivisions, '/images/ranks/lol-rank-images/silver.webp'),
      tier('gold', 'Gold', 4, lolDivisions, '/images/ranks/lol-rank-images/gold.webp'),
      tier('platinum', 'Platinum', 5, lolDivisions, '/images/ranks/lol-rank-images/platinum.webp'),
      tier('emerald', 'Emerald', 6, lolDivisions, '/images/ranks/lol-rank-images/emerald.webp'),
      tier('diamond', 'Diamond', 7, lolDivisions, '/images/ranks/lol-rank-images/diamond.webp'),
      tier('master', 'Master', 8, undefined, '/images/ranks/lol-rank-images/master.webp'),

    ],
  },
  {
    // LoL Arena (client PDF 2026-11-19): five ranks, no divisions.
    id: 'lol-arena',
    gameSlug: 'league-of-legends',
    name: 'League of Legends Arena',
    tiers: [
      tier('wood', 'Wood', 1, undefined, '/images/ranks/arena/wood.webp'),
      tier('bronze', 'Bronze', 2, undefined, '/images/ranks/arena/bronze.webp'),
      tier('silver', 'Silver', 3, undefined, '/images/ranks/arena/silver.webp'),
      tier('gold', 'Gold', 4, undefined, '/images/ranks/arena/gold.webp'),
      // Shown as Platinum (client price files 2026-12-28); the id stays "gladiator" for stored prices and orders.
      tier('gladiator', 'Platinum', 5, undefined, '/images/ranks/lol-rank-images/platinum.webp'),
    ],
  },
  {
    id: 'valorant-competitive',
    gameSlug: 'valorant',
    name: 'VALORANT Competitive',
    tiers: [
      tier('iron', 'Iron', 1, valorantDivisions, '/images/ranks/valorant-rank-icons/iron.webp'),
      tier('bronze', 'Bronze', 2, valorantDivisions, '/images/ranks/valorant-rank-icons/bronze.webp'),
      tier('silver', 'Silver', 3, valorantDivisions, '/images/ranks/valorant-rank-icons/silver.webp'),
      tier('gold', 'Gold', 4, valorantDivisions, '/images/ranks/valorant-rank-icons/gold.webp'),
      tier('platinum', 'Platinum', 5, valorantDivisions, '/images/ranks/valorant-rank-icons/platinum.webp'),
      tier('diamond', 'Diamond', 6, valorantDivisions, '/images/ranks/valorant-rank-icons/diamond.webp'),
      tier('ascendant', 'Ascendant', 7, valorantDivisions, '/images/ranks/valorant-rank-icons/ascendant.webp'),
      tier('immortal', 'Immortal', 8, valorantDivisions, '/images/ranks/valorant-rank-icons/immortal.webp'),
      tier('radiant', 'Radiant', 9, undefined, '/images/ranks/valorant-rank-icons/radiant.webp'),
    ],
  },
  {
    id: 'tft-ranked',
    gameSlug: 'teamfight-tactics',
    name: 'TFT Ranked',
    mode: 'Ranked',
    tiers: [
      tier('iron', 'Iron', 1, lolDivisions, '/images/ranks/lol-rank-images/iron.webp'),
      tier('bronze', 'Bronze', 2, lolDivisions, '/images/ranks/lol-rank-images/bronze.webp'),
      tier('silver', 'Silver', 3, lolDivisions, '/images/ranks/lol-rank-images/silver.webp'),
      tier('gold', 'Gold', 4, lolDivisions, '/images/ranks/lol-rank-images/gold.webp'),
      tier('platinum', 'Platinum', 5, lolDivisions, '/images/ranks/lol-rank-images/platinum.webp'),
      tier('emerald', 'Emerald', 6, lolDivisions, '/images/ranks/lol-rank-images/emerald.webp'),
      tier('diamond', 'Diamond', 7, lolDivisions, '/images/ranks/lol-rank-images/diamond.webp'),
      tier('master', 'Master', 8, undefined, '/images/ranks/lol-rank-images/master.webp'),

    ],
  },
  {
    id: 'tft-double-up',
    gameSlug: 'teamfight-tactics',
    name: 'TFT Double Up',
    mode: 'Double Up',
    tiers: [
      tier('iron', 'Iron', 1, lolDivisions, '/images/ranks/lol-rank-images/iron.webp'),
      tier('bronze', 'Bronze', 2, lolDivisions, '/images/ranks/lol-rank-images/bronze.webp'),
      tier('silver', 'Silver', 3, lolDivisions, '/images/ranks/lol-rank-images/silver.webp'),
      tier('gold', 'Gold', 4, lolDivisions, '/images/ranks/lol-rank-images/gold.webp'),
      tier('platinum', 'Platinum', 5, lolDivisions, '/images/ranks/lol-rank-images/platinum.webp'),
      tier('emerald', 'Emerald', 6, lolDivisions, '/images/ranks/lol-rank-images/emerald.webp'),
      tier('diamond', 'Diamond', 7, lolDivisions, '/images/ranks/lol-rank-images/diamond.webp'),
      tier('master', 'Master', 8, undefined, '/images/ranks/lol-rank-images/master.webp'),

    ],
  },
]

export function getRankSystem(id: string): RankSystem | undefined {
  return rankSystems.find((system) => system.id === id)
}

export function getRankSystemsByGame(gameSlug: string): RankSystem[] {
  return rankSystems.filter((system) => system.gameSlug === gameSlug)
}

export function getTier(rankSystemId: string, tierId: string): RankTier | undefined {
  const system = getRankSystem(rankSystemId)
  return system?.tiers.find((tier) => tier.id === tierId)
}

export function getDivision(
  rankSystemId: string,
  tierId: string,
  divisionId: string,
): RankDivision | undefined {
  const tier = getTier(rankSystemId, tierId)
  return tier?.divisions?.find((division) => division.id === divisionId)
}

export function getDivisionOrder(
  rankSystemId: string,
  tierId: string,
  divisionId: string | null,
): number {
  if (!divisionId) return 0
  const tier = getTier(rankSystemId, tierId)
  const division = tier?.divisions?.find((d) => d.id === divisionId)
  return division && tier ? (tier.divisions ?? []).indexOf(division) + 1 : 0
}

export function rankScore(
  rankSystemId: string,
  selection: RankSelection | null,
): number | null {
  if (!selection) return null
  const tier = getTier(rankSystemId, selection.tierId)
  if (!tier) return null
  return tier.order * 10 + getDivisionOrder(rankSystemId, selection.tierId, selection.divisionId)
}

export function isTargetAboveCurrent(
  rankSystemId: string,
  current: RankSelection | null,
  target: RankSelection | null,
): boolean {
  if (!current || !target) return false
  const currentScore = rankScore(rankSystemId, current)
  const targetScore = rankScore(rankSystemId, target)
  return currentScore !== null && targetScore !== null && targetScore > currentScore
}

/** How many divisions above the current rank a random target can be. */
const RANDOM_TARGET_MAX_STEPS = 8

/**
 * A random current rank and a higher target, both with a division, to start
 * the rank forms from an example instead of an empty one (client request
 * 2026-12-28). Null when the system has no two ranks with divisions.
 */
export function randomRankPair(rankSystemId: string, random: () => number = Math.random): { current: RankSelection; target: RankSelection } | null {
  const ladder: RankSelection[] = [...(getRankSystem(rankSystemId)?.tiers ?? [])]
    .sort((a, b) => a.order - b.order)
    .flatMap((t) => (t.divisions ?? []).map((d) => ({ tierId: t.id, divisionId: d.id })))
  if (ladder.length < 2) return null
  const from = Math.floor(random() * (ladder.length - 1))
  const steps = 1 + Math.floor(random() * Math.min(RANDOM_TARGET_MAX_STEPS, ladder.length - 1 - from))
  return { current: ladder[from], target: ladder[from + steps] }
}

export function formatRankLabel(
  rankSystemId: string,
  selection: RankSelection | null,
): string {
  if (!selection) return 'Not selected'
  const tier = getTier(rankSystemId, selection.tierId)
  const division = selection.divisionId
    ? getDivision(rankSystemId, selection.tierId, selection.divisionId)
    : undefined
  const parts = [tier?.name ?? selection.tierId, division?.label].filter(Boolean)
  return parts.join(' ')
}
