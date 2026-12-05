import type { GameFaqItem } from '@/types/game'

/**
 * FAQ on each game page (also sent to search engines as FAQPage data).
 * Rewritten 2026-12-05: the old text said boosting was not offered and no
 * login was ever asked for, which is no longer true. Answers reuse the
 * service FAQ sentences (lib/content/faqAC.ts) where they say the same thing.
 */

const ACCOUNT: GameFaqItem = {
  q: 'Do I have to share my account?',
  a: 'Only in Solo, where the booster plays on your account: your login is encrypted and only they can see it during a session. In Duo and in coaching you play on your own account and share no login.',
}
const START_A = 'Most orders start within an hour of payment, once a booster takes your order and has your account details.'
const PROTECT_A =
  "Your login is encrypted, only your booster can see it during a session, and every view is logged. Boosting is against Riot Games' rules, so no service can promise zero risk."
const PLAY_DURING: GameFaqItem = {
  q: 'Can I play on my account during the boost?',
  a: 'Yes. Pause the order from your order page whenever you want to play, then resume it when you are done. Please do not play while your booster has a session running.',
}
const PROBLEM: GameFaqItem = {
  q: 'What if something goes wrong with my order?',
  a: 'Report a problem from your order page. Our team reviews every report, and refunds are decided case by case.',
}

export const gameFaqs: Record<string, GameFaqItem[]> = {
  'league-of-legends': [
    {
      q: 'Is League of Legends boosting safe?',
      a: "Your login is encrypted and only your booster can see it, during a play session, and every view is logged. You can add VPN and Appear Offline for free. Boosting is against Riot Games' rules, so no service can promise zero risk, but our boosters play carefully to keep it low.",
    },
    { q: 'How fast does my LoL boost start?', a: START_A },
    ACCOUNT,
    PLAY_DURING,
    PROBLEM,
  ],
  valorant: [
    { q: 'Is VALORANT boosting safe?', a: PROTECT_A },
    { q: 'How fast does my VALORANT boost start?', a: START_A },
    ACCOUNT,
    PLAY_DURING,
    PROBLEM,
  ],
  'teamfight-tactics': [
    { q: 'Is TFT boosting safe?', a: PROTECT_A },
    { q: 'How fast does my TFT boost start?', a: START_A },
    ACCOUNT,
    PLAY_DURING,
    PROBLEM,
  ],
}

export function getGameFaqs(gameSlug: string): GameFaqItem[] {
  return gameFaqs[gameSlug] ?? gameFaqs['league-of-legends']
}
