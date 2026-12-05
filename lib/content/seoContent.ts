/**
 * Written guides for search engines and visitors (2026-12-05): a short text
 * on every game page and every service page. Plain English, translated in
 * lib/i18n/catalog/<locale>.ts like the FAQs (keyed by the English text).
 * Keep every sentence true to how the site works; shared sentences are
 * written once below so they are translated once.
 */

export interface GameSeo {
  heading: string
  paragraphs: string[]
}

export interface ServiceSeo {
  heading: string
  paragraphs: string[]
  included: string[]
}

const ORDER_PAGE =
  'Every order has its own page where you follow the progress, chat with your booster and pause the order when you want to play.'

export const gameSeo: Record<string, GameSeo> = {
  'league-of-legends': {
    heading: 'League of Legends boosting with verified players',
    paragraphs: [
      'LoL boosting means a skilled, verified player helps your account reach a goal: a higher rank, a set number of wins, strong placement matches or a higher champion mastery. You choose the service, set your goal and see the price before you pay.',
      ORDER_PAGE,
      'In most services you choose Solo, where the booster plays on your account, or Duo, where you play together and keep your login to yourself. Prefer to improve on your own? LoL coaching gives you live 1-on-1 sessions with a vetted coach.',
    ],
  },
  valorant: {
    heading: 'VALORANT boosting and coaching',
    paragraphs: [
      'VALORANT boosting lets a verified high-rank player help you climb the competitive ladder. Order a Rank Boost to reach a target rank, a Win Boost for a set number of competitive wins, or let a booster play your placement matches.',
      ORDER_PAGE,
      'For a Rank Boost you can choose Duo to play together with the booster without sharing your login. Want to grow your own aim and game sense? VALORANT coaching gives you live 1-on-1 sessions with a vetted coach.',
    ],
  },
  'teamfight-tactics': {
    heading: 'Teamfight Tactics boosting and coaching',
    paragraphs: [
      'TFT boosting lets a verified high-rank player help your account climb. Order a Rank Boost to reach a target rank, a Win Boost for a set number of wins, placement matches at the start of a set, or a Double Up Boost for the duo ladder.',
      ORDER_PAGE,
      'Want to master compositions and economy yourself? TFT coaching gives you live 1-on-1 sessions with a vetted coach who reviews your lobbies and gives you a clear plan to climb.',
    ],
  },
}

// "What's included" lines shared by several services.
const LOGIN = 'Encrypted login, visible only to your booster during a session'
const FREE_SAFETY = 'Free VPN and Appear Offline options'
const TRACK = 'Progress updates and a private chat on your order page'
const PAUSE = 'Pause and resume the order whenever you want to play'
const CHECK = 'Completion screenshots checked by our team'
const DUO = 'Duo option: play together with the booster, no login shared'
const COACH_LIVE = 'Live sessions over voice and screen sharing'
const COACH_NO_LOGIN = 'No account login needed'
const COACH_FOCUS = 'Sessions focused on the skills you choose'
const COACHING_INCLUDED = [COACH_LIVE, COACH_NO_LOGIN, COACH_FOCUS, TRACK]

const COACH_HOURS =
  'Order from 1 to 10 hours and split them across sessions that suit you. You keep playing on your own account the whole time.'
const PLACEMENTS_LEFT = 'Enter only the games you still have left and follow every match on your order page.'

export const serviceSeo: Record<string, ServiceSeo> = {
  'league-of-legends:rank-boost': {
    heading: 'LoL Rank Boost: reach the rank you want',
    paragraphs: [
      'A League of Legends Rank Boost (also called elo boost) takes your account from its current rank to the rank you choose, division by division. Set your current LP and LP gains and the price adjusts to the real number of games needed.',
      'Choose Solo to let a verified booster play on your account, or Duo to climb together in your own games. Extras such as Priority Order, Solo Queue Only or a specific champion let you shape the boost the way you want.',
    ],
    included: [LOGIN, FREE_SAFETY, TRACK, PAUSE, CHECK],
  },
  'league-of-legends:win-boost': {
    heading: 'LoL Net Win Boost: climb one win at a time',
    paragraphs: [
      'A Net Win Boost gives you a set number of ranked net wins on League of Legends, up to 5 per order. Net wins are wins minus losses, so every loss is made up with an extra win.',
      'It suits players who are close to a promotion, want to help their MMR or prefer to climb in small steps. Choose Solo, or play the games yourself with the booster in Duo.',
    ],
    included: [DUO, FREE_SAFETY, TRACK, CHECK],
  },
  'league-of-legends:placement-boost': {
    heading: 'LoL Placement Boost: start the season strong',
    paragraphs: [
      'Your placement matches decide where your ranked season starts. With a Placement Boost, a verified booster plays your remaining placement games, up to 5 per order, to give you the best possible starting rank.',
      'Already played a few? Enter only the games you have left. Choose Solo, or Duo to play every placement match together with the booster.',
    ],
    included: [DUO, LOGIN, TRACK, CHECK],
  },
  'league-of-legends:arena-boost': {
    heading: 'LoL Arena Boost: first place finishes in Arena',
    paragraphs: [
      'An Arena Boost gives you 1 to 5 Arena wins, where a win is a 1st place finish. Arena games are short, so most orders are done within a few hours of the booster starting.',
      'Let a booster win on your account in Solo, or team up with them in Duo. You can pick the champions you want them to play.',
    ],
    included: [DUO, FREE_SAFETY, TRACK, CHECK],
  },
  'league-of-legends:normal-matches': {
    heading: 'LoL Normal Games Boost: progress without ranked pressure',
    paragraphs: [
      'A booster plays normal games on your account: Blind Pick, Draft Pick or ARAM. Pay for every game played, or only for the games won.',
      'It is a simple way to level up, finish event missions or collect rewards while you take a break from ranked.',
    ],
    included: [LOGIN, TRACK, PAUSE, CHECK],
  },
  'league-of-legends:champion-mastery': {
    heading: 'LoL Champion Mastery Boost: master your favourite champion',
    paragraphs: [
      'Pick a champion and the mastery level you want. A booster plays that champion on your account until the level is reached, so you get the mastery rewards without the grind.',
      'You can follow every session on your order page and pause the order whenever you want to play yourself.',
    ],
    included: [LOGIN, TRACK, PAUSE, CHECK],
  },
  'league-of-legends:level-boost': {
    heading: 'LoL Level Boost: get your account ready for ranked',
    paragraphs: [
      'A Level Boost takes your League of Legends account from its current level to the level you want. Level 30 unlocks ranked games, so it is the fastest way to start climbing on a new account.',
      'The booster plays on your account, and you can add VPN and Appear Offline for free.',
    ],
    included: [LOGIN, FREE_SAFETY, TRACK, PAUSE],
  },
  'league-of-legends:coaching': {
    heading: 'LoL Coaching: learn to climb on your own',
    paragraphs: [
      'League of Legends coaching gives you live 1-on-1 sessions with a vetted coach. They watch you play, review your games and give you a clear plan for laning, macro, teamfights or mindset.',
      COACH_HOURS,
    ],
    included: COACHING_INCLUDED,
  },
  'valorant:rank-boost': {
    heading: 'VALORANT Rank Boost: climb the competitive ladder',
    paragraphs: [
      'A VALORANT Rank Boost takes your account from its current rank to the rank you choose, from Iron up to Radiant. A verified high-rank player handles the games so you skip the grind.',
      'Choose Solo to let the booster play on your account, or Duo to queue together and keep your login to yourself.',
    ],
    included: [DUO, LOGIN, TRACK, PAUSE, CHECK],
  },
  'valorant:win-boost': {
    heading: 'VALORANT Win Boost: a set number of competitive wins',
    paragraphs: [
      'Order the number of competitive wins you need and a verified booster plays on your account until every win is done. Only wins count, so a loss never reduces what you get.',
      'It is a flexible way to push for the next rank or recover after a losing streak.',
    ],
    included: [LOGIN, TRACK, PAUSE, CHECK],
  },
  'valorant:placement-boost': {
    heading: 'VALORANT Placement Boost: start the act on a high note',
    paragraphs: [
      'Your placement matches set your starting rank. A verified booster plays your remaining competitive placement matches on your account, up to 5 per order.',
      PLACEMENTS_LEFT,
    ],
    included: [LOGIN, TRACK, CHECK],
  },
  'valorant:unrated-matches': {
    heading: 'VALORANT Unrated Matches: progress without the pressure',
    paragraphs: [
      'A booster plays unrated VALORANT matches for you, from 1 to 50 per order. Every match played counts, won or lost.',
      'It is a good way to level up your account or finish missions. Choose Solo, or Duo to play the matches together.',
    ],
    included: [DUO, LOGIN, TRACK, PAUSE],
  },
  'valorant:coaching': {
    heading: 'VALORANT Coaching: sharpen your aim and game sense',
    paragraphs: [
      'VALORANT coaching gives you live 1-on-1 sessions with a vetted coach. They watch you play, review your matches and help with aim, crosshair placement, utility and game sense.',
      COACH_HOURS,
    ],
    included: COACHING_INCLUDED,
  },
  'teamfight-tactics:rank-boost': {
    heading: 'TFT Rank Boost: climb to your target rank',
    paragraphs: [
      'A Teamfight Tactics Rank Boost takes your account from its current rank to the rank you choose. A verified high-rank player plays your ranked games with strong compositions and economy.',
      'Follow the rank your booster posts after each session and pause the order whenever you want to play.',
    ],
    included: [LOGIN, TRACK, PAUSE, CHECK],
  },
  'teamfight-tactics:win-boost': {
    heading: 'TFT Win Boost: a set number of wins',
    paragraphs: [
      'Order the number of Teamfight Tactics wins you need and a verified booster plays on your account until they are done. Only wins count toward your order.',
      'It is a flexible way to push for a promotion or finish an objective.',
    ],
    included: [LOGIN, TRACK, PAUSE, CHECK],
  },
  'teamfight-tactics:placement-boost': {
    heading: 'TFT Placement Boost: a strong start to the set',
    paragraphs: [
      'A verified booster plays your remaining Teamfight Tactics placement matches on your account, up to 5 per order, so your season starts from the best possible rank.',
      PLACEMENTS_LEFT,
    ],
    included: [LOGIN, TRACK, CHECK],
  },
  'teamfight-tactics:double-up-boost': {
    heading: 'TFT Double Up Boost: climb the Double Up ladder',
    paragraphs: [
      'A Double Up Boost takes your account from its current Double Up rank to the rank you choose. A verified booster plays Double Up games until your target is reached.',
      'Choose Solo, or Duo to play the games together with the booster.',
    ],
    included: [DUO, LOGIN, TRACK, CHECK],
  },
  'teamfight-tactics:coaching': {
    heading: 'TFT Coaching: master compositions and economy',
    paragraphs: [
      'TFT coaching gives you live 1-on-1 sessions with a vetted coach. They review your lobbies and help with compositions, economy, augments and positioning.',
      COACH_HOURS,
    ],
    included: COACHING_INCLUDED,
  },
}

export function seoForService(gameSlug: string, serviceSlug: string): ServiceSeo | null {
  return serviceSeo[`${gameSlug}:${serviceSlug}`] ?? null
}

/** Every text above, for the translation check (lib/i18n/catalog-strings.ts). */
export function seoContentStrings(): string[] {
  const out: string[] = []
  for (const g of Object.values(gameSeo)) out.push(g.heading, ...g.paragraphs)
  for (const s of Object.values(serviceSeo)) out.push(s.heading, ...s.paragraphs, ...s.included)
  return out
}
