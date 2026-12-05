/**
 * Services that can also be ordered as Duo: the customer plays on their own
 * account together with the booster, no login shared. Keep in step with the
 * order form's Duo option.
 */
export const DUO_SERVICES: Record<string, string[]> = {
  'league-of-legends': ['rank-boost', 'win-boost', 'placement-boost', 'arena-boost'],
  valorant: ['rank-boost', 'unrated-matches'],
  'teamfight-tactics': ['double-up-boost'],
}
