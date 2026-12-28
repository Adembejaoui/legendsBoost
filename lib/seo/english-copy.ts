import { formatMoney } from '@/lib/money'
import { GAME_COPY_DE, SERVICE_COPY_DE, sharedCopyDe } from './german-copy'
import { GAME_COPY_FR, SERVICE_COPY_FR, sharedCopyFr } from './french-copy'
import { GAME_COPY_ES, SERVICE_COPY_ES, sharedCopyEs } from './spanish-copy'
import { GAME_COPY_SV, SERVICE_COPY_SV, sharedCopySv } from './swedish-copy'
import { GAME_COPY_NB, SERVICE_COPY_NB, sharedCopyNb } from './norwegian-copy'
import { GAME_COPY_AR, SERVICE_COPY_AR, sharedCopyAr } from './arabic-copy'
import { GAME_COPY_IT, SERVICE_COPY_IT, sharedCopyIt } from './italian-copy'
import { GAME_COPY_PL, SERVICE_COPY_PL, sharedCopyPl } from './polish-copy'
import { GAME_COPY_RU, SERVICE_COPY_RU, sharedCopyRu } from './russian-copy'

/**
 * English page texts from the client's on-page SEO PDFs (2026-12-22):
 * H1, meta title, meta description and the intro under the first H2 of the
 * game and service pages. The other languages have their own PDFs
 * (lib/seo/german-copy.ts, french-copy.ts, spanish-copy.ts, swedish-copy.ts,
 * norwegian-copy.ts, arabic-copy.ts, italian-copy.ts, polish-copy.ts, russian-copy.ts);
 * the functions below pick the language. Other languages keep their translated texts
 * (lib/content/seoContent.ts + lib/i18n/catalog/<code>.ts), so nothing here
 * needs a translation.
 *
 * "{price}" in a description is the live starting price of the page (the
 * lowest one on a game page); without a live price the "From {price}."
 * sentence is left out, so a description never shows a wrong amount.
 *
 * In paragraphs, [words](/path) is a link (components/seo/InlineLinks.tsx).
 */

export interface PageCopy {
  h1?: string
  /** Full title, used as is (already ends with "| LegendsBoost"). */
  title?: string
  description?: string
  /** Text right under the H1, in place of the short description. */
  lead?: string
  /** New H2 text above the intro. */
  heading?: string
  /**
   * "add": the paragraph goes first, above the existing ones.
   * "replace": these paragraphs replace every paragraph under the H2.
   * "replace-first": only the first paragraph is replaced.
   * "replace-sentence": only the first sentence is replaced.
   * "after-sentence": the text goes right after the first sentence.
   * "last" is one more paragraph at the end.
   */
  intro?: { mode: 'add' | 'replace' | 'replace-first' | 'replace-sentence' | 'after-sentence'; paragraphs: string[]; last?: string }
  /** Extra paragraph at the end of the "Why choose us?" box (service pages). */
  whyExtra?: string
  /** "What's included" list in place of the shared one (service pages; Polish and Russian PDFs). */
  included?: string[]
  /** The four "How it works" steps in place of the shared ones (service pages). */
  steps?: string[]
  /** Questions of this page in place of the catalog ones, on the page and in the FAQ data for search engines. */
  faq?: { question: string; answer: string }[]
}

export const GAME_COPY_EN: Record<string, PageCopy> = {
  'league-of-legends': {
    // H1 and meta title stay as they are (PDF 23).
    description:
      'Buy LoL boosting from Challenger boosters. Rank boost, net win, placement, Arena, champion mastery and coaching, solo or duo. Pause anytime.',
    heading: 'League of Legends boosting with Challenger players',
    intro: {
      mode: 'replace',
      paragraphs: [
        'LoL boosting lets a Challenger player help your account reach a goal, such as a higher rank or more wins. Choose your service below, follow your order live and pause anytime.',
      ],
    },
  },
  valorant: {
    h1: 'Valorant Boosting | Valorant Boost Services',
    title: 'Valorant Boosting: Buy Safe Valorant Boost | LegendsBoost',
    description:
      'Buy Valorant boosting from high-rank boosters. Rank boost, wins, placements and unrated matches, solo or duo. Pause anytime. From {price}.',
    intro: {
      mode: 'replace-first',
      paragraphs: [
        'Valorant boosting lets a high-rank booster help you climb the competitive ladder. Order a Rank Boost to reach a target rank, a Win Boost for a set number of competitive wins, or let a booster play your placement matches. Choose solo, or play duo with a booster without sharing your login.',
      ],
    },
  },
  'teamfight-tactics': {
    h1: 'TFT Boosting | Teamfight Tactics Boost Services',
    // Meta title stays as it is (PDF 17).
    description:
      'Buy a TFT boost from Challenger boosters. Rank boost, wins, placements, Double Up and coaching, with secure payment. Pause anytime.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'TFT boosting lets a Challenger booster help your account climb with a rank boost, wins, placements or Double Up. Choose your service below, follow your order live and pause anytime.',
      ],
    },
  },
}

export const SERVICE_COPY_EN: Record<string, PageCopy> = {
  'league-of-legends:rank-boost': {
    h1: 'LoL Rank Boost | League of Legends Rank Boosting',
    title: 'LoL Rank Boost: Buy Safe Rank Boosting | LegendsBoost',
    description:
      'Buy a LoL rank boost from Challenger boosters. LoL elo boost, solo or duo, with live order tracking and pause anytime. From {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'A LoL rank boost moves your League of Legends account from your current rank to the rank you want, division by division. Our elo boosters are Challenger players who handle every LoL elo boost and rank boosting order. Choose solo, where a booster plays on your account, or duo, where you play together. Use the calculator below to see your price before you pay. Want a different service? See our [League of Legends boost](/) page.',
      ],
    },
    whyExtra:
      'Every league of legends rank boost on LegendsBoost is handled by a Challenger booster. Our lol boosting service lets you follow your progress, chat with your booster, and pause or resume your order from your dashboard. Your login is encrypted and only visible to your booster during a session.',
  },
  'league-of-legends:placement-boost': {
    h1: 'LoL Placement Boost | League of Legends Placement Matches',
    title: 'LoL Placement Boost: Buy Safe Placement Boosting | LegendsBoost',
    description: 'Buy a LoL placement boost from Challenger boosters. Solo or duo, live order tracking and secure payment. From {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'A LoL placement boost lets a Challenger booster play your League of Legends placement matches, so your ranked season gets a strong start. Choose solo, where the booster plays on your account, or duo, where you play together. Enter how many placement matches you have left and see your price before you pay.',
      ],
    },
  },
  'league-of-legends:normal-matches': {
    // H1 stays as it is (PDF 4).
    title: 'LoL Normal Games Boost: Buy Safe Normal Games Boosting | LegendsBoost',
    description: 'Buy a LoL normal games boost from Challenger boosters. Blind Pick, Draft Pick and ARAM, pay per game or per win. From {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'A LoL normal games boost lets a Challenger booster play unranked League of Legends games on your account in Blind Pick, Draft Pick or ARAM. It is a simple way to level up, finish event missions or collect rewards without ranked pressure. Pay per game played, or only for games won. Choose Duo to play together with our Challenger booster.',
      ],
    },
  },
  'league-of-legends:coaching': {
    h1: 'LoL Coaching | League of Legends Coach',
    title: 'LoL Coaching: Learn From a Challenger Coach | LegendsBoost',
    description: 'Book LoL coaching with a Challenger coach. Live 1-on-1 sessions over voice and screen share, from 1 to 10 hours. From {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'League of Legends coaching gives you a live 1-on-1 session with a Challenger LoL coach. Your coach watches you play, reviews your games and builds a clear plan to climb, covering laning, macro, teamfights, mechanics or mindset. Book from 1 to 10 hours and play on your own account, without sharing your login.',
      ],
    },
  },
  'league-of-legends:champion-mastery': {
    h1: 'LoL Champion Mastery Boost',
    title: 'LoL Champion Mastery Boost: Buy Safe Mastery Boosting | LegendsBoost',
    description: 'Buy a LoL champion mastery boost from Challenger boosters. Pick your champion and mastery level, track your order live. From {price}.',
  },
  'league-of-legends:win-boost': {
    h1: 'LoL Net Win Boost',
    title: 'LoL Net Win Boost: Buy Safe Ranked Net Wins | LegendsBoost',
    description: 'Buy a LoL net win boost from Challenger boosters. Choose your number of ranked wins, solo or duo, with live order tracking. From {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'A LoL net win boost lets a Challenger booster play ranked games on your account until you gain the number of net wins you chose, up to 5 per order. Net wins are wins minus losses, so every loss is offset by an extra win. Choose solo, or play duo together with the booster.',
      ],
    },
  },
  'league-of-legends:level-boost': {
    h1: 'LoL Level Boost | League of Legends Level Boosting',
    title: 'LoL Level Boost: Buy Safe Account Leveling | LegendsBoost',
    description: 'Buy a LoL level boost from Challenger boosters. Get your account to level 30 and unlock ranked. Live order tracking. From {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'A LoL level boost lets a Challenger booster play on your League of Legends account to raise its level, from your current level to the one you want. Level 30 unlocks ranked, so it is the fastest way to get a new account ready to climb. Choose your server and levels below and see your price before you pay.',
      ],
    },
  },
  'league-of-legends:arena-boost': {
    h1: 'LoL Arena Boost | League of Legends Arena Wins',
    title: 'LoL Arena Boost: Buy Safe Arena 1st Place Wins | LegendsBoost',
    description: 'Buy a LoL Arena boost from Challenger boosters. Get 1st place wins, solo or duo, with live order tracking. From {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'A LoL Arena boost lets a Challenger booster win 1st place finishes in League of Legends Arena, on your account or together with you in duo. Choose from 1 to 5 wins, pick your server and see your price before you pay.',
      ],
    },
  },
  'valorant:rank-boost': {
    h1: 'Valorant Rank Boost | Valorant Rank Boosting',
    title: 'Valorant Rank Boost: Buy Safe Rank Boosting | LegendsBoost',
    description: 'Buy a Valorant rank boost from high-rank boosters. Iron to Radiant, solo or duo, live order tracking and pause anytime. From {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'A Valorant rank boost takes your competitive account from your current rank to the rank you want, from Iron up to Radiant. Choose solo, where a high-rank booster plays on your account, or duo, where you play together without sharing your login. Pick your current and desired rank below and see your price before you pay.',
      ],
    },
  },
  'valorant:win-boost': {
    h1: 'Valorant Win Boost | VALORANT Competitive Wins',
    title: 'Valorant Win Boost: Buy Safe Competitive Wins | LegendsBoost',
    description: 'Buy a Valorant win boost from high-rank boosters. Choose your number of competitive wins, and only wins count. Live order tracking. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'A Valorant win boost has a high-rank booster play competitive matches on your account until you reach the number of wins you chose. Only wins count, so losses do not reduce your total. Pick your wins below and see your price before you pay.',
      ],
    },
  },
  'valorant:placement-boost': {
    h1: 'Valorant Placement Boost | VALORANT Placement Matches',
    title: 'Valorant Placement Boost: Buy Safe Placement Matches | LegendsBoost',
    description: 'Buy a Valorant placement boost from high-rank boosters. Up to 5 placement matches per order, with live order tracking. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'A Valorant placement boost has a high-rank booster play your remaining competitive placement matches, up to 5 per order, so you start the act with a higher rank. Follow your progress on your order page.',
      ],
    },
  },
  'valorant:unrated-matches': {
    h1: 'Valorant Unrated Matches | VALORANT Unrated Boost',
    title: 'Valorant Unrated Matches: Buy Safe Unrated Boost | LegendsBoost',
    description: 'Buy Valorant unrated matches played by high-rank boosters. 1 to 10 matches, solo or duo, with live order tracking. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'Valorant unrated matches let a high-rank booster play unrated games on your account, from 1 to 10 matches per order. Choose solo, or play duo alongside the booster, and pause or resume your order anytime.',
      ],
    },
  },
  'valorant:coaching': {
    h1: 'Valorant Coaching | Learn From a High-Rank Coach',
    title: 'Valorant Coaching: Learn From a High-Rank Coach | LegendsBoost',
    description:
      'Book Valorant coaching with a high-rank coach. Live 1-on-1 sessions where they watch you play, review your games and build a plan to climb. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'Valorant coaching gives you live 1-on-1 sessions with a high-rank coach who watches you play, reviews your games and builds a plan to sharpen your aim and game sense.',
      ],
    },
  },
  'teamfight-tactics:rank-boost': {
    h1: 'TFT Rank Boost | Teamfight Tactics Rank Boosting',
    title: 'TFT Rank Boost: Buy Safe Rank Boosting | LegendsBoost',
    description:
      'Buy a TFT rank boost from Challenger boosters. Go from your current rank to your target rank, with live order tracking and secure payment. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'A TFT rank boost takes your account from its current rank to the rank you choose. A Challenger booster plays your ranked games, and tiers and divisions follow the TFT ranked system. Follow your progress live on your order page and pause anytime.',
      ],
    },
  },
  'teamfight-tactics:placement-boost': {
    h1: 'TFT Placement Boost | Teamfight Tactics Placement Matches',
    title: 'TFT Placement Boost: Buy Safe Placement Matches | LegendsBoost',
    description:
      'Buy a TFT placement boost from Challenger boosters. We play your placement matches for a strong start to the set. Live order tracking. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'A TFT placement boost has a Challenger booster play your remaining Teamfight Tactics placement matches on your account, so you start the set with a higher rank. Follow your progress live on your order page.',
      ],
    },
  },
  'teamfight-tactics:win-boost': {
    h1: 'TFT Win Boost | Teamfight Tactics Wins',
    title: 'TFT Win Boost: Buy Safe Wins | LegendsBoost',
    description: 'Buy a TFT win boost from Challenger boosters. Choose a set number of wins, with live order tracking and secure payment. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'A TFT win boost has a Challenger booster play Teamfight Tactics on your account until you reach the number of wins you chose. Pick your wins below and see your price before you pay.',
      ],
    },
  },
  'teamfight-tactics:double-up-boost': {
    h1: 'TFT Double Up Boost | Double Up Rank Boosting',
    title: 'TFT Double Up Boost: Buy Safe Rank Boosting | LegendsBoost',
    description:
      'Buy a TFT Double Up boost from Challenger boosters. Climb the Double Up ladder from your current rank to your target rank. Live order tracking. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'A TFT Double Up boost takes your account from its current Double Up rank to the rank you choose. A Challenger booster plays Double Up games on your account until your target is reached, and you can follow your progress live.',
      ],
    },
  },
  'teamfight-tactics:coaching': {
    h1: 'TFT Coaching | Teamfight Tactics Coach',
    title: 'TFT Coaching: Learn From a Challenger Coach | LegendsBoost',
    description: 'Book TFT coaching with a Challenger coach. Live 1-on-1 sessions where they watch you play and build a plan to climb. From {price}.',
    intro: {
      mode: 'replace',
      paragraphs: [
        'TFT coaching gives you live 1-on-1 sessions with a Challenger coach who watches you play, reviews your games and builds a plan to help you master compositions and economy.',
      ],
    },
  },
}

/** All Games page (/games, PDF 12): new first paragraph under "Boosting and coaching for every game". */
export const GAMES_PAGE_INTRO_EN =
  'LegendsBoost offers game boosting services for League of Legends, VALORANT and Teamfight Tactics. Choose your game, pick a service such as a rank boost, wins, placements or coaching, and see your full price before you pay. Play solo, duo, or learn with a coach.'

/**
 * English texts shared by every game and service page, with "verified"
 * replaced by the word the PDFs use for that game: "high-rank" on VALORANT
 * (its top rank is Radiant), "Challenger" on League of Legends and TFT.
 */
export function sharedCopyEn(gameSlug: string | null) {
  const word = gameSlug === 'valorant' ? 'high-rank' : 'Challenger'
  return {
    about1: `At LegendsBoost, our goal goes beyond a higher rank: we want to help you play at your best. Every order is handled by a ${word} booster or coach, so your climb is smooth, well planned and worth it.`,
    guideStep3: `A ${word} booster or coach takes your order, usually within an hour.`,
    soloText: `A ${word} booster plays on your account while you're away. Your login is encrypted and only your booster can see it during a session. Pause whenever you want to play.`,
    coachText: `A ${word} coach works with you live over voice and screen share, for 1 to 10 hours. You never share your login.`,
  }
}
export type SharedCopy = ReturnType<typeof sharedCopyEn>

const GAME_COPY: Record<string, Record<string, PageCopy>> = { en: GAME_COPY_EN, de: GAME_COPY_DE, fr: GAME_COPY_FR, es: GAME_COPY_ES, sv: GAME_COPY_SV, nb: GAME_COPY_NB, ar: GAME_COPY_AR, it: GAME_COPY_IT, pl: GAME_COPY_PL, ru: GAME_COPY_RU }
const SERVICE_COPY: Record<string, Record<string, PageCopy>> = { en: SERVICE_COPY_EN, de: SERVICE_COPY_DE, fr: SERVICE_COPY_FR, es: SERVICE_COPY_ES, sv: SERVICE_COPY_SV, nb: SERVICE_COPY_NB, ar: SERVICE_COPY_AR, it: SERVICE_COPY_IT, pl: SERVICE_COPY_PL, ru: SERVICE_COPY_RU }

export function gameCopy(locale: string, gameSlug: string): PageCopy | null {
  return GAME_COPY[locale]?.[gameSlug] ?? null
}

export function serviceCopy(locale: string, gameSlug: string, serviceSlug: string): PageCopy | null {
  return SERVICE_COPY[locale]?.[`${gameSlug}:${serviceSlug}`] ?? null
}

export function sharedCopy(locale: string, gameSlug: string | null, serviceSlug: string | null = null): SharedCopy | null {
  if (locale === 'en') return sharedCopyEn(gameSlug)
  if (locale === 'de') return sharedCopyDe(gameSlug, serviceSlug)
  if (locale === 'fr') return sharedCopyFr(gameSlug, serviceSlug)
  if (locale === 'es') return sharedCopyEs(gameSlug)
  if (locale === 'sv') return sharedCopySv(gameSlug)
  if (locale === 'nb') return sharedCopyNb(gameSlug)
  if (locale === 'ar') return sharedCopyAr(gameSlug)
  if (locale === 'pl') return sharedCopyPl(gameSlug)
  if (locale === 'ru') return sharedCopyRu(gameSlug)
  return locale === 'it' ? sharedCopyIt(gameSlug) : null
}

/** Fill "{price}", or drop the price ("From {price}.", "Ab {price}.", "LoL Rank Boost dès {price}.") when there is no live price. */
export function withPrice(description: string, price: string | null): string {
  return price ? description.replace('{price}', price) : description.replace(/\s*(?:From|Ab) \{price\}\.?|\s*(?:dès|desde|från|fra|ابتداءً من|da|od|от) \{price\}/, '').trim()
}

/** The live price as the PDFs write it: "4,77 USD" in Russian too, where Intl would show "4,77 $". */
export function copyPrice(price: { amount: number; currency: string }, locale: string): string {
  const text = formatMoney(price.amount, price.currency, locale)
  return locale === 'ru' ? text.replace('$', 'USD') : text
}

/** The paragraphs under the H2 once the copy's intro is applied. */
export function applyIntro(paragraphs: string[], copy: PageCopy | null): string[] {
  const intro = copy?.intro
  if (!intro) return paragraphs
  const last = intro.last ? [intro.last] : []
  if (intro.mode === 'add') return [...intro.paragraphs, ...paragraphs, ...last]
  if (intro.mode === 'replace') return [...intro.paragraphs, ...last]
  if (intro.mode === 'replace-first') return [...intro.paragraphs, ...paragraphs.slice(1), ...last]
  const [, sentence, rest] = /^(.*?[.!?])(?:\s+(.*))?$/.exec(paragraphs[0] ?? '') ?? [null, '', '']
  const first = [intro.mode === 'after-sentence' ? sentence : '', ...intro.paragraphs, rest].filter(Boolean).join(' ')
  return [first, ...paragraphs.slice(1), ...last]
}
