/**
 * FAQ shown under the order form (client PDFs 2026-11-19: Rank Boost and
 * Arena). Plain text: edit the questions and answers here, keep each answer
 * short. A page shows its FAQ when its key ("game:service") is listed below;
 * add more pages the same way.
 *
 * Answers describe how the site really works (completion with screenshots
 * and customer confirmation, pause at any time, encrypted login, admin-
 * reviewed refunds). Keep them true if the process changes.
 */
export interface FaqItem {
  question: string
  answer: string
}

// Answers shared by several services (same text as the first page that used them).
const START: FaqItem = {
  question: 'How quickly will my order start?',
  answer: 'Most orders start within an hour of payment, once a booster takes your order and has your account details.',
}
const PROGRESS: FaqItem = {
  question: 'Can I follow the progress of my rank boost?',
  answer: 'Yes. Your order page shows the status, the rank your booster posts after each session and a private chat with your booster.',
}
const SAFE: FaqItem = {
  question: 'Is my account safe during the boost?',
  answer:
    "Your login is encrypted, only your booster can see it during a session, and every view is logged. Boosting is against Riot Games' rules, so no service can promise zero risk, but our boosters play carefully to keep it low.",
}
const RANK_SAFE: FaqItem = {
  question: 'Is my account safe?',
  answer:
    "Your login is encrypted and only your booster can see it, during a play session, and every view is logged. You can add VPN and Appear Offline for free. Boosting is against Riot Games' rules, so no service can promise zero risk, but our boosters play carefully to keep it low.",
}
const PROTECT: FaqItem = {
  question: 'What is done to protect my account?',
  answer:
    "Your login is encrypted, only your booster can see it during a session, and every view is logged. Boosting is against Riot Games' rules, so no service can promise zero risk.",
}
const RANK_PLAY_DURING: FaqItem = {
  question: 'Can I play on my account during the boost?',
  answer:
    'Yes. Pause the order from your order page whenever you want to play, then resume it when you are done. Please do not play ranked games while your booster has a session running.',
}
const SCHEDULE: FaqItem = {
  question: 'Can I choose when the boosting takes place?',
  answer:
    'Tell your booster the times that suit you in the order chat. You can also pause the order from your order page whenever you want to play, then resume it.',
}
const WIN_START: FaqItem = {
  question: 'How soon will my Win Boost start?',
  answer: START.answer,
}
const WIN_PLAY_DURING: FaqItem = {
  question: 'Can I still use my account during Win Boosting?',
  answer:
    'Yes. Pause the order from your order page whenever you want to play, then resume it when you are done. Please do not play while your booster has a session running.',
}
const WIN_LOSS: FaqItem = {
  question: 'What happens if the booster loses a match?',
  answer: 'Only wins count toward your order, so a loss does not reduce the number of wins you receive.',
}
const COMPLETION =
  'Your booster completes the order with screenshots, which you see on your order page. Our team checks them and marks the order Completed. If something is wrong, report a problem.'
const WINS_DONE: FaqItem = { question: 'What happens when the wins are done?', answer: COMPLETION }
const PLACEMENTS_DONE: FaqItem = { question: 'What happens when my placements are done?', answer: COMPLETION }
const ORDER_DONE: FaqItem = { question: 'What happens when my order is done?', answer: COMPLETION }
const PLACEMENT_COUNT: FaqItem = {
  question: 'How many games does a Placement Boost cover?',
  answer:
    'You choose how many placement matches are left on your account, up to 5 per order. Each game counts once it is played, whatever the result: no service can guarantee the outcome of a match.',
}
const PLACEMENT_PLAYED: FaqItem = {
  question: 'Can I still buy this if I have already played some placement matches?',
  answer: 'Yes. Enter only the placement matches you still have left. The booster takes over from there.',
}
// Coaching is the same on every game: live sessions, no login shared.
const COACHING: FaqItem[] = [
  {
    question: 'How does coaching work?',
    answer:
      'After payment, a vetted coach takes your order and you agree on session times in the order chat. Sessions run live over voice and screen sharing: your coach watches you play, reviews your games and gives you a clear plan to improve.',
  },
  {
    question: 'Do I need to share my login for coaching?',
    answer: 'No. Coaching never needs your account login: you play on your own account while your coach watches.',
  },
  {
    question: 'How many hours can I order?',
    answer: 'From 1 to 10 hours per order. You can split them across several sessions, agreed with your coach in the order chat.',
  },
  {
    question: 'What can my coach help with?',
    answer:
      'Pick what to work on when you order, such as mechanics or a review of your recent games. Your coach adapts each session to your rank and goals.',
  },
]

export const faqAC: Record<string, FaqItem[]> = {
  'league-of-legends:rank-boost': [
    {
      question: 'How does a Rank Boost work?',
      answer:
        'Choose your current and desired rank, your server and the extras you want, then pay. A Challenger booster takes your order and plays until your desired rank is reached. In Solo the booster plays on your account; in Duo you play together with the booster.',
    },
    {
      question: 'How long does it take?',
      answer:
        'It depends on how many divisions you buy and your LP gains. Most orders start within an hour of payment. Priority Order moves yours ahead of standard orders. Your booster posts your current rank after every session, so you can follow the progress on your order page.',
    },
    {
      question: 'Is my account safe?',
      answer:
        'Your login is encrypted and only your booster can see it, during a play session, and every view is logged. You can add VPN and Appear Offline for free. Boosting is against Riot Games\' rules, so no service can promise zero risk, but our boosters play carefully to keep it low.',
    },
    {
      question: 'Can I play on my account during the boost?',
      answer:
        'Yes. Pause the order from your order page whenever you want to play, then resume it when you are done. Please do not play ranked games while your booster has a session running.',
    },
    {
      question: 'What if I am not happy with the result?',
      answer:
        'When your booster finishes, the screenshots of the final rank appear on your order page and our team checks them before marking the order Completed. If something is wrong, report a problem and our team will review it.',
    },
  ],
  'league-of-legends:arena-boost': [
    {
      question: 'What is an Arena Boost?',
      answer:
        'You choose how many Arena wins you want (1 to 5) and your server. A booster wins those games for you on your account (Solo), or plays them together with you (Duo).',
    },
    {
      question: 'How long does an Arena Boost take?',
      answer:
        'Arena games are short, so most orders are done within a few hours of the booster starting. Priority moves your order ahead of standard orders.',
    },
    {
      question: 'Can I choose the champions?',
      answer:
        'Yes. In Solo, Specific Champion and Role is free, and OTP Champ Only makes the booster play one champion of your choice. In Duo, Your Champions and Roles lets you pick them.',
    },
    {
      question: 'Is my account safe during an Arena Boost?',
      answer:
        'Your login is encrypted and only visible to your booster during a session. VPN and Appear Offline are free in Solo. As with any boosting service, Riot Games\' rules apply and no one can promise zero risk.',
    },
    {
      question: 'What happens when the wins are done?',
      answer:
        'Your booster completes the order with screenshots, which you see on your order page. Our team checks them and marks the order Completed. If something is wrong, report a problem.',
    },
  ],
  'league-of-legends:placement-boost': [
    {
      question: 'What is Placement Matches Boosting?',
      answer:
        'A booster plays your remaining placement matches so your season starts from the best possible rank. Choose Solo to let the booster play on your account, or Duo to play the games together.',
    },
    {
      question: 'Can I play with the booster during Placement Matches?',
      answer:
        'Yes. Choose Duo to play every placement match together with the booster on your own account. You do not share your login in Duo.',
    },
    {
      question: 'How many games does a Placement Boost cover?',
      answer:
        'You choose how many placement matches are left on your account, up to 5 per order. Each game counts once it is played, whatever the result: no service can guarantee the outcome of a match.',
    },
    {
      question: 'Can I still buy this if I have already played some placement matches?',
      answer:
        'Yes. Enter only the placement matches you still have left. The booster takes over from there.',
    },
    {
      question: 'What if I was ranked before but not last season?',
      answer:
        'You can still order placements. Enter your last known rank so the booster knows what to expect, and choose how many placement matches are left.',
    },
    {
      question: 'What happens when my placements are done?',
      answer:
        'Your booster completes the order with screenshots, which you see on your order page. Our team checks them and marks the order Completed. If something is wrong, report a problem.',
    },
  ],
  'league-of-legends:normal-matches': [
    {
      question: 'What does Normal Games Boosting involve?',
      answer:
        'A booster plays normal (unranked) games on your account. It suits players who want to level up, finish in-game objectives or collect rewards without the pressure of ranked.',
    },
    {
      question: 'Do I pay per game or per win?',
      answer:
        'Both are possible. Choose Games to pay for every game played, won or lost, or Wins to pay only for games won (20% more per game).',
    },
    {
      // Client price file 2026-12-28: Duo option on Normal Games.
      question: 'Can I play duo with the booster?',
      answer: 'Yes. Choose the Duo option and play together with our Challenger booster.',
    },
    {
      question: 'Which game modes are available?',
      answer:
        'Blind Pick, Draft Pick and ARAM. Pick the modes you prefer when you configure your order.',
    },
    {
      question: 'Can this service help with event missions or leveling up a pass?',
      answer:
        'Yes. Tell your booster in the order chat which missions or pass goals you want to progress, and they will plan the games around them.',
    },
    {
      question: 'Is my account safe during the boost?',
      answer:
        'Your login is encrypted, only your booster can see it during a session, and every view is logged. Boosting is against Riot Games\' rules, so no service can promise zero risk, but our boosters play carefully to keep it low.',
    },
  ],
  'teamfight-tactics:rank-boost': [
    {
      question: 'What is Rank Boosting in TFT?',
      answer:
        'A professional player plays ranked Teamfight Tactics games on your account until you reach the rank you chose.',
    },
    {
      question: 'How quickly will my order start?',
      answer:
        'Most orders start within an hour of payment, once a booster takes your order and has your account details.',
    },
    {
      question: 'Can I follow the progress of my rank boost?',
      answer:
        'Yes. Your order page shows the status, the rank your booster posts after each session and a private chat with your booster.',
    },
    {
      question: 'What is done to protect my account?',
      answer:
        'Your login is encrypted, only your booster can see it during a session, and every view is logged. Boosting is against Riot Games\' rules, so no service can promise zero risk.',
    },
    {
      question: 'Can I choose when the boosting takes place?',
      answer:
        'Tell your booster the times that suit you in the order chat. You can also pause the order from your order page whenever you want to play, then resume it.',
    },
  ],
  'teamfight-tactics:win-boost': [
    {
      question: 'What exactly is Win Boosting?',
      answer:
        'A professional booster plays ranked games on your account until a set number of wins is reached, to help you climb or finish an objective.',
    },
    {
      question: 'How soon will my Win Boost start?',
      answer:
        'Most orders start within an hour of payment, once a booster takes your order and has your account details.',
    },
    {
      question: 'Can I still use my account during Win Boosting?',
      answer:
        'Yes. Pause the order from your order page whenever you want to play, then resume it when you are done. Please do not play while your booster has a session running.',
    },
    {
      question: 'What happens if the booster loses a match?',
      answer:
        'Only wins count toward your order, so a loss does not reduce the number of wins you receive.',
    },
    {
      question: 'What if I reach a new division during the boost?',
      answer:
        'The booster keeps playing until every win in your order is done, so you get the full number of wins you paid for.',
    },
  ],
  'teamfight-tactics:placement-boost': [
    {
      question: 'What is TFT Placement Matches Boosting?',
      answer:
        'A booster plays your remaining Teamfight Tactics placement matches on your account so your season starts from the best possible rank.',
    },
    {
      question: 'How many games does a Placement Boost cover?',
      answer:
        'You choose how many placement matches are left on your account, up to 5 per order. Each game counts once it is played, whatever the result: no service can guarantee the outcome of a match.',
    },
    {
      question: 'Can I still buy this if I have already played some placement matches?',
      answer:
        'Yes. Enter only the placement matches you still have left. The booster takes over from there.',
    },
    {
      question: 'What happens when my placements are done?',
      answer:
        'Your booster completes the order with screenshots, which you see on your order page. Our team checks them and marks the order Completed. If something is wrong, report a problem.',
    },
  ],

  // Services that had no FAQ yet (2026-12-05), in the style of the old
  // site's service FAQs. Shared answers reuse the exact text above so each
  // sentence is translated once (lib/i18n/catalog).
  'league-of-legends:win-boost': [
    {
      question: 'What is a Net Win Boost?',
      answer:
        'You choose how many net wins you want, up to 5 per order. Net wins are wins minus losses: if the booster loses a game, one more win is played to make up for it. In Solo the booster plays on your account; in Duo you play together and share no login.',
    },
    START,
    RANK_SAFE,
    RANK_PLAY_DURING,
    WINS_DONE,
  ],
  'league-of-legends:champion-mastery': [
    {
      question: 'What is a Champion Mastery Boost?',
      answer:
        'Choose a champion and the mastery level you want. A booster plays that champion on your account until the level is reached.',
    },
    START,
    RANK_PLAY_DURING,
    SAFE,
    ORDER_DONE,
  ],
  'league-of-legends:level-boost': [
    {
      question: 'What is a Level Boost?',
      answer:
        'A booster plays on your account from your current level to the level you want. Level 30 unlocks ranked games.',
    },
    START,
    RANK_PLAY_DURING,
    RANK_SAFE,
    ORDER_DONE,
  ],
  'league-of-legends:coaching': COACHING,
  'valorant:rank-boost': [
    {
      question: 'How does a VALORANT Rank Boost work?',
      answer:
        'Choose your current and desired rank, then pay. A high-rank booster plays until your desired rank is reached. In Solo the booster plays on your account; in Duo you play together with the booster and share no login.',
    },
    START,
    PROGRESS,
    RANK_PLAY_DURING,
    SAFE,
    ORDER_DONE,
  ],
  'valorant:win-boost': [
    {
      question: 'What is a VALORANT Win Boost?',
      answer: 'You choose how many competitive wins you want. A booster plays on your account until every win is done.',
    },
    WIN_START,
    WIN_PLAY_DURING,
    WIN_LOSS,
    SAFE,
    WINS_DONE,
  ],
  'valorant:placement-boost': [
    {
      question: 'What is a VALORANT Placement Boost?',
      answer:
        'A booster plays your remaining competitive placement matches on your account so you start from the best possible rank.',
    },
    PLACEMENT_COUNT,
    PLACEMENT_PLAYED,
    SAFE,
    PLACEMENTS_DONE,
  ],
  'valorant:unrated-matches': [
    {
      question: 'What is the Unrated Matches service?',
      answer:
        'A booster plays unrated VALORANT matches on your account. It suits players who want to level up their account or finish missions without the pressure of competitive.',
    },
    {
      question: 'How many matches can I order?',
      answer: 'From 1 to 10 unrated matches per order. Every match played counts, won or lost.',
    },
    START,
    RANK_PLAY_DURING,
    SAFE,
  ],
  'valorant:coaching': COACHING,
  'teamfight-tactics:double-up-boost': [
    {
      question: 'What is a Double Up Boost?',
      answer:
        'A booster plays Teamfight Tactics Double Up games on your account until you reach the Double Up rank you chose.',
    },
    START,
    PROGRESS,
    PROTECT,
    SCHEDULE,
  ],
  'teamfight-tactics:coaching': COACHING,
}

export function faqFor(gameSlug: string, serviceSlug: string): FaqItem[] {
  return faqAC[`${gameSlug}:${serviceSlug}`] ?? []
}
