import type { PageCopy, SharedCopy } from './english-copy'

/**
 * German page texts from the client's on-page SEO PDFs 24-46 (2026-12-25):
 * H1, meta title, meta description and the intro under the first H2 of the
 * game and service pages. Same rules as lib/seo/english-copy.ts, which picks
 * the language. The home page (PDF 24) is in lib/content/home/de.json and
 * messages/de.json, the All Games page (PDF 34) in messages/de.json, and the
 * titles and descriptions of the game pages in lib/seo/page-overrides.ts.
 */

export const GAME_COPY_DE: Record<string, PageCopy> = {
  'league-of-legends': {
    h1: 'LoLBoost & LoL Elo Boost | League of Legends Boosting-Services',
    heading: 'League-of-Legends-Boosting mit Challenger-Spielern',
    intro: {
      mode: 'replace',
      paragraphs: [
        'Ein LoL Elo Boost bringt dein Konto zu einem Ziel, zum Beispiel einem höheren Rang oder einer bestimmten Anzahl an Siegen. Ein Challenger-Spieler spielt auf deinem Konto. Wähle unten deinen Service, verfolge deine Bestellung live und pausiere jederzeit.',
      ],
    },
  },
  valorant: {
    h1: 'VALORANT Boost | VALORANT-Boosting-Services',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Beim VALORANT-Boosting hilft dir ein Booster mit hohem Rang, im Competitive aufzusteigen. Wähle unten deinen Service, verfolge deine Bestellung live und pausiere jederzeit.',
      ],
    },
  },
  'teamfight-tactics': {
    h1: 'TFT Boost | Teamfight Tactics Boosting-Services',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Beim TFT-Boosting hilft dir ein Challenger-Booster, auf der Rangleiter aufzusteigen. Wähle unten deinen Service, verfolge deine Bestellung live und pausiere jederzeit.',
      ],
    },
  },
}

export const SERVICE_COPY_DE: Record<string, PageCopy> = {
  'league-of-legends:rank-boost': {
    h1: 'LoL Rank Boost | League of Legends Rank Boosting',
    title: 'LoL Rank Boost kaufen: Sicheres Rank Boosting | LegendsBoost',
    description:
      'LoL Rank Boost kaufen: Von deinem aktuellen Rang zu deinem Wunschrang, Solo oder Duo, mit Challenger-Boostern und Live-Tracking. Ab {price}.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Ein LoL Rank Boost (auch Ranking Boost genannt) bringt dein Konto Division für Division von deinem aktuellen Rang zu deinem Wunschrang. Ein Challenger-Booster spielt deine Ranglistenspiele, du verfolgst den Fortschritt live auf deiner Bestellseite und kannst jederzeit pausieren.',
      ],
      last: 'Mehr zu unserem [League of Legends Boost](/) findest du auf der Startseite.',
    },
  },
  'league-of-legends:win-boost': {
    h1: 'LoL Net Win Boost | League of Legends Net Win Boosting',
    title: 'LoL Net Win Boost kaufen: Sichere Net Wins | LegendsBoost',
    description:
      'LoL Net Win Boost kaufen: Eine feste Anzahl an Net Wins in der Rangliste, mit Challenger-Boostern und Live-Tracking. Ab {price}.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Ein LoL Net Win Boost bringt dir eine feste Anzahl an Net Wins in der Rangliste, bis zu 5 pro Bestellung. Ein Challenger-Booster spielt auf deinem Konto, bis die Siege erreicht sind, und du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'league-of-legends:level-boost': {
    h1: 'LoL Level Boost | League of Legends Level Boosting',
    title: 'LoL Level Boost kaufen: Account auf Level 30 | LegendsBoost',
    description:
      'LoL Level Boost kaufen: Dein Account wird von deinem aktuellen Level auf dein Wunschlevel gebracht. Ab Level 30 spielst du Ranked. Ab {price}.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Ein LoL Level Boost bringt deinen League-of-Legends-Account von seinem aktuellen Level auf das Level, das du wählst. Ein Challenger-Booster spielt auf deinem Konto, und ab Level 30 kannst du Ranked spielen. Du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'league-of-legends:coaching': {
    h1: 'LoL Coaching | League of Legends Coach',
    title: 'LoL Coaching buchen: Lerne von einem Challenger-Coach | LegendsBoost',
    description:
      'LoL Coaching buchen: Live-1:1-Sessions mit einem Challenger-Coach, der dir beim Spielen zuschaut, deine Spiele analysiert und einen Plan zum Aufstieg erstellt. Ab {price}.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'League-of-Legends-Coaching bietet dir Live-Einzelsessions mit einem Challenger-Coach, der dir beim Spielen zuschaut, deine Spiele analysiert und dir einen klaren Plan zum Aufstieg gibt. Du lernst direkt von einem LoL Coach, der selbst auf hohem Rang spielt.',
      ],
    },
  },
  'league-of-legends:arena-boost': {
    h1: 'LoL Arena Boost | League of Legends Arena Siege',
    title: 'LoL Arena Boost kaufen: Arena-Siege sichern | LegendsBoost',
    description:
      'LoL Arena Boost kaufen: 1 bis 5 Arena-Siege (1. Platz), auf deinem Konto oder zusammen mit einem Challenger-Booster. Live-Tracking. Ab {price}.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Ein LoL Arena Boost bringt dir 1 bis 5 Arena-Siege, wobei ein Sieg ein erster Platz ist. Ein Challenger-Booster spielt auf deinem Konto oder spielt zusammen mit dir, und du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'league-of-legends:normal-matches': {
    h1: 'LoL Normal Games Boost | Normale Spiele Boosting',
    title: 'LoL Normal Games Boost kaufen: Normale Spiele | LegendsBoost',
    description:
      'LoL Normal Games Boost kaufen: Normale Spiele oder Siege in Blind Pick, Draft Pick und ARAM, gespielt von einem Challenger-Booster. Live-Tracking. Ab {price}.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Ein LoL Normal Games Boost bringt dich weiter, ohne Ranked-Druck: Ein Challenger-Booster spielt normale Spiele auf deinem Konto, in Blind Pick, Draft Pick oder ARAM. Du wählst die Anzahl der Spiele oder Siege und verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'league-of-legends:placement-boost': {
    h1: 'LoL Placement Boost | League of Legends Placement Matches',
    title: 'LoL Placement Boost kaufen: Sichere Placement-Spiele | LegendsBoost',
    description:
      'LoL Placement Boost kaufen: Deine Platzierungsspiele zu Beginn der Ranked-Saison, gespielt von einem Challenger-Booster. Live-Tracking. Ab {price}.',
    intro: {
      mode: 'after-sentence',
      paragraphs: [
        'Mit einem LoL Placement Boost spielt ein Challenger-Booster deine Platzierungsspiele auf deinem Konto, und du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'league-of-legends:champion-mastery': {
    h1: 'LoL Champion Mastery Boost | Champion-Meisterschaft Boost',
    title: 'LoL Champion Mastery Boost kaufen | LegendsBoost',
    description:
      'LoL Champion Mastery Boost kaufen: Dein Lieblingschampion auf dein Ziel-Meisterschaftslevel, gespielt von einem Challenger-Booster. Live-Tracking. Ab {price}.',
    intro: {
      mode: 'add',
      paragraphs: [
        'Du wählst einen Champion und ein Ziel-Meisterschaftslevel. Ein Challenger-Booster spielt diesen Champion auf deinem Konto, bis das Level erreicht ist, und du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'valorant:rank-boost': {
    h1: 'Valorant Rank Boost | VALORANT Rank Boosting',
    title: 'Valorant Rank Boost kaufen: Sicheres Rank Boosting | LegendsBoost',
    description:
      'Valorant Rank Boost kaufen: Von deinem aktuellen Competitive-Rang zu deinem Zielrang, Solo oder Duo, mit Boostern mit hohem Rang. Ab {price}.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Ein Valorant Rank Boost bringt deinen Account von deinem aktuellen Rang zum gewählten Rang, von Iron bis Radiant. Ein Booster mit hohem Rang übernimmt die Spiele, und du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'valorant:win-boost': {
    h1: 'Valorant Win Boost | VALORANT Competitive-Siege',
    title: 'Valorant Win Boost kaufen: Sichere Competitive-Siege | LegendsBoost',
    description:
      'Valorant Win Boost kaufen: Eine feste Anzahl an Competitive-Siegen, gespielt von Boostern mit hohem Rang. Live-Tracking und sichere Zahlung.',
    intro: {
      mode: 'add',
      paragraphs: [
        'Ein Valorant Win Boost bringt dir die Anzahl an Competitive-Siegen, die du wählst. Ein Booster mit hohem Rang spielt auf deinem Konto, bis alle Siege erreicht sind, und du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'valorant:placement-boost': {
    h1: 'Valorant Placement Boost | VALORANT Placement-Spiele',
    title: 'Valorant Placement Boost kaufen: Sichere Placement-Spiele | LegendsBoost',
    description:
      'Valorant Placement Boost kaufen: Deine Competitive-Placement-Spiele, gespielt von Boostern mit hohem Rang. Live-Tracking und sichere Zahlung.',
    intro: {
      mode: 'add',
      paragraphs: [
        'Ein Valorant Placement Boost lässt einen Booster mit hohem Rang deine verbleibenden Competitive-Placement-Spiele spielen, damit du mit einem höheren Rang in den Akt startest. Du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'valorant:unrated-matches': {
    h1: 'Valorant Unrated Matches | VALORANT Unrated Boost',
    title: 'Valorant Unrated Matches kaufen: Sicherer Unrated Boost | LegendsBoost',
    description:
      'Valorant Unrated Matches kaufen: Unrated-Spiele, gespielt von Boostern mit hohem Rang, solo oder im Duo. Live-Tracking und sichere Zahlung.',
    intro: {
      mode: 'add',
      paragraphs: [
        'Bei Valorant Unrated Matches spielt ein Booster mit hohem Rang Unrated-Spiele auf deinem Konto. Du wählst die Anzahl der Spiele, spielst solo oder im Duo und kannst deine Bestellung jederzeit pausieren.',
      ],
    },
  },
  'valorant:coaching': {
    h1: 'Valorant Coaching | VALORANT Coach',
    title: 'Valorant Coaching buchen: Lerne von einem Coach mit hohem Rang | LegendsBoost',
    description:
      'Valorant Coaching buchen: Live-1:1-Sessions mit einem Coach mit hohem Rang, der dir beim Spielen zuschaut, deine Spiele analysiert und einen Plan zum Aufstieg erstellt.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Valorant Coaching bietet dir Live-Einzelsessions mit einem Coach mit hohem Rang, der dir beim Spielen zuschaut, deine Spiele analysiert und dir hilft, dein Aim und dein Game Sense zu verbessern.',
      ],
    },
  },
  'teamfight-tactics:rank-boost': {
    h1: 'TFT Rank Boost | Teamfight Tactics Rank Boosting',
    title: 'TFT Rank Boost kaufen: Sicheres Rank Boosting | LegendsBoost',
    description:
      'TFT Rank Boost kaufen: Von deinem aktuellen TFT-Rang zu deinem Zielrang, mit Challenger-Boostern und Live-Tracking. Ab {price}.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'Ein TFT Rank Boost bringt deinen Account von seinem aktuellen Rang zum gewählten Rang. Ein Challenger-Booster spielt deine Ranglistenspiele, Stufen und Divisionen folgen dem TFT-Rangsystem, und du verfolgst den Fortschritt live.',
      ],
    },
  },
  'teamfight-tactics:win-boost': {
    h1: 'TFT Win Boost | Teamfight Tactics Siege',
    title: 'TFT Win Boost kaufen: Sichere Siege | LegendsBoost',
    description:
      'TFT Win Boost kaufen: Eine feste Anzahl an Siegen in Teamfight Tactics, gespielt von Challenger-Boostern. Live-Tracking und sichere Zahlung.',
    intro: {
      mode: 'add',
      paragraphs: [
        'Ein TFT Win Boost bringt dir die Anzahl an Siegen, die du wählst. Ein Challenger-Booster spielt Teamfight Tactics auf deinem Konto, bis alle Siege erreicht sind, und du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'teamfight-tactics:placement-boost': {
    h1: 'TFT Placement Boost | Teamfight Tactics Placement-Spiele',
    title: 'TFT Placement Boost kaufen: Sichere Placement-Spiele | LegendsBoost',
    description:
      'TFT Placement Boost kaufen: Deine Teamfight-Tactics-Placement-Spiele, gespielt von Challenger-Boostern. Live-Tracking und sichere Zahlung.',
    intro: {
      mode: 'add',
      paragraphs: [
        'Ein TFT Placement Boost lässt einen Challenger-Booster deine verbleibenden Teamfight-Tactics-Placement-Spiele auf deinem Konto spielen, damit du mit einem höheren Rang in das Set startest. Du verfolgst den Fortschritt live auf deiner Bestellseite.',
      ],
    },
  },
  'teamfight-tactics:double-up-boost': {
    h1: 'TFT Double Up Boost | Double Up Rank Boosting',
    title: 'TFT Double Up Boost kaufen: Sicheres Rank Boosting | LegendsBoost',
    description:
      'TFT Double Up Boost kaufen: Von deinem aktuellen Double-Up-Rang zu deinem Zielrang, gespielt von Challenger-Boostern. Live-Tracking und sichere Zahlung.',
    intro: {
      mode: 'add',
      paragraphs: [
        'Ein TFT Double Up Boost bringt deinen Account von seinem aktuellen Double-Up-Rang zum gewählten Rang. Ein Challenger-Booster spielt Double-Up-Spiele auf deinem Konto, bis dein Ziel erreicht ist, und du verfolgst den Fortschritt live.',
      ],
    },
  },
  'teamfight-tactics:coaching': {
    h1: 'TFT Coaching | Teamfight Tactics Coach',
    title: 'TFT Coaching buchen: Lerne von einem Challenger-Coach | LegendsBoost',
    description:
      'TFT Coaching buchen: Live-1:1-Sessions mit einem Challenger-Coach, der dir beim Spielen zuschaut und einen Plan zum Aufstieg erstellt.',
    intro: {
      mode: 'replace-sentence',
      paragraphs: [
        'TFT-Coaching bietet dir Live-Einzelsessions mit einem Challenger-Coach, der dir beim Spielen zuschaut, deine Spiele analysiert und dir hilft, Kompositionen und Wirtschaft zu meistern.',
      ],
    },
  },
}

/** Who takes the order, where a PDF asks for other words than "Booster oder Coach" (PDFs 38-41, 43-46). */
const WHO_DE: Record<string, string> = {
  'valorant:win-boost': 'Booster mit hohem Rang',
  'valorant:placement-boost': 'Booster mit hohem Rang',
  'valorant:unrated-matches': 'Booster mit hohem Rang',
  'valorant:coaching': 'Coach mit hohem Rang',
  'teamfight-tactics:win-boost': 'Challenger-Booster',
  'teamfight-tactics:placement-boost': 'Challenger-Booster',
  'teamfight-tactics:double-up-boost': 'Challenger-Booster',
  'teamfight-tactics:coaching': 'Challenger-Coach',
}

/** Shared texts: "Challenger" on League of Legends and TFT, "mit hohem Rang" on VALORANT and /games. */
export function sharedCopyDe(gameSlug: string | null, serviceSlug: string | null): SharedCopy {
  const challenger = gameSlug === 'league-of-legends' || gameSlug === 'teamfight-tactics'
  const who = WHO_DE[`${gameSlug}:${serviceSlug}`] ?? (challenger ? 'Challenger-Booster oder Coach' : 'Booster oder Coach mit hohem Rang')
  const booster = challenger ? 'Challenger-Booster' : 'Booster mit hohem Rang'
  const coach = challenger ? 'Challenger-Coach' : 'Coach mit hohem Rang'
  return {
    about1: `Bei LegendsBoost geht es uns um mehr als einen höheren Rang: Wir wollen dir helfen, dein bestes Spiel zu zeigen. Jede Bestellung übernimmt ein ${who}, damit dein Aufstieg reibungslos, gut geplant und lohnend ist.`,
    guideStep3: `Ein ${who} übernimmt deine Bestellung, meist innerhalb einer Stunde.`,
    soloText: `Ein ${booster} spielt auf deinem Konto, während du weg bist. Deine Login-Daten sind verschlüsselt, und nur dein Booster kann sie während einer Session sehen. Pausiere, wann immer du spielen willst.`,
    coachText: `Ein ${coach} arbeitet live mit dir per Voice und Bildschirmfreigabe, 1 bis 10 Stunden. Du teilst nie deine Login-Daten.`,
  }
}
