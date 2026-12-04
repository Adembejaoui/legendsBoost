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

export const faqAC: Record<string, FaqItem[]> = {
  'league-of-legends:rank-boost': [
    {
      question: 'How does a Rank Boost work?',
      answer:
        'Choose your current and desired rank, your server and the extras you want, then pay. A verified booster takes your order and plays until your desired rank is reached. In Solo the booster plays on your account; in Duo you play together with the booster.',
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
        'Both are possible. Choose Games to pay for every game played, won or lost, or Wins to pay only for games won (50% more per game).',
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
}

export function faqFor(gameSlug: string, serviceSlug: string): FaqItem[] {
  return faqAC[`${gameSlug}:${serviceSlug}`] ?? []
}
