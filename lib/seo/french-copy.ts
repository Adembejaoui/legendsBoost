import type { PageCopy, SharedCopy } from './english-copy'

/**
 * French page texts from the client's on-page SEO PDFs 49-71 (2026-12-25):
 * H1, meta title, meta description and the intro right under the H1 ("lead").
 * Same rules as lib/seo/english-copy.ts, which picks the language. The home
 * page (PDF 49) is in lib/content/home/fr.json and messages/fr.json, the All
 * Games page (PDF 53) in messages/fr.json, and the titles and descriptions of
 * the game pages in lib/seo/page-overrides.ts.
 */

export const GAME_COPY_FR: Record<string, PageCopy> = {
  valorant: {
    h1: "Valorant Boost | Service de boosting VALORANT",
    lead:
      "Prenez l'avantage sur tout le classement compétitif avec notre service de Valorant boost. Choisissez un boost de rang, de victoires ou de parties non classées : chaque service affiche son prix de départ, et vous réglez votre rang, vos options et vos extras à l'étape suivante.",
  },
  'league-of-legends': {
    h1: "LoL Elo Boost | Services de boosting League of Legends",
    lead:
      "Un accompagnement classé à chaque étape de votre ascension, avec notre service de LoL Elo Boost et de boosting LoL. Choisissez un boost de rang, de victoires, de placements, d'Arena ou de maîtrise : chaque service affiche son prix de départ, et vous réglez votre rang, vos options et vos extras à l'étape suivante.",
  },
  'teamfight-tactics': {
    h1: "TFT Boost | Services de boosting Teamfight Tactics",
    lead:
      "Jouez plus malin et atteignez le palier suivant avec notre service de TFT boost. Choisissez un boost de rang, de victoires, de placements ou de Double Up : chaque service affiche son prix de départ, et vous réglez votre rang, vos options et vos extras à l'étape suivante.",
  },
}

export const SERVICE_COPY_FR: Record<string, PageCopy> = {
  'league-of-legends:rank-boost': {
    h1: "LoL Rank Boost | Rank Boost League of Legends",
    title: "LoL Rank Boost : montez de rang en sécurité | LegendsBoost",
    description:
      "LoL Rank Boost dès {price}. De votre rang actuel au rang visé, joué par un booster Challenger. Solo ou Duo, paiement sécurisé et suivi en direct.",
    lead:
      "Un LoL Rank Boost amène votre compte de votre rang League of Legends actuel au rang visé. Un booster Challenger joue vos parties, paliers et divisions suivent le classement de LoL, et vous suivez la progression en direct.",
  },
  'league-of-legends:placement-boost': {
    h1: "LoL Placement Boost | Placement Boost League of Legends",
    title: "LoL Placement Boost : parties de placement | LegendsBoost",
    description:
      "LoL Placement Boost dès {price}. Vos parties de placement en début de saison classée, jouées par un booster Challenger. Suivi en direct.",
    lead:
      "Avec un LoL Placement Boost, un booster Challenger joue vos parties de placement restantes sur votre compte, jusqu'à 5 par commande, pour viser le meilleur rang de départ possible.",
  },
  'league-of-legends:level-boost': {
    h1: "LoL Level Boost | Boost de niveau League of Legends",
    title: "LoL Level Boost : montez de niveau vite | LegendsBoost",
    description:
      "LoL Level Boost dès {price}. Votre compte monté du niveau actuel au niveau voulu (le niveau 30 débloque le classé). Paiement sécurisé.",
    lead:
      "Un LoL Level Boost monte votre compte League of Legends de votre niveau actuel au niveau voulu. Le niveau 30 débloque le classé, et vous suivez la commande en direct.",
  },
  'league-of-legends:normal-matches': {
    h1: "LoL Normal Games Boost | Boost parties normales LoL",
    title: "LoL Normal Games Boost : parties normales | LegendsBoost",
    description:
      "LoL Normal Games Boost dès {price}. Parties ou victoires normales sur League of Legends, avec vos modes préférés en option. Suivi en direct.",
    lead:
      "Un LoL Normal Games Boost vous offre des parties normales (non classées) ou des victoires sur League of Legends, avec vos modes de jeu préférés en option.",
  },
  'league-of-legends:win-boost': {
    h1: "LoL Net Win Boost | Boost de victoires nettes League of Legends",
    title: "LoL Net Win Boost : victoires nettes classées | LegendsBoost",
    description:
      "LoL Net Win Boost dès {price}. Un nombre défini de victoires nettes en classé, jouées par un booster Challenger. Paiement sécurisé, suivi en direct.",
    lead:
      "Un LoL Net Win Boost vous apporte un nombre défini de victoires nettes en classé sur League of Legends : un booster Challenger joue sur votre compte jusqu'à atteindre l'objectif.",
  },
  'league-of-legends:arena-boost': {
    h1: "LoL Arena Boost | Boost Arena League of Legends",
    title: "LoL Arena Boost : victoires en 1re place | LegendsBoost",
    description:
      "LoL Arena Boost dès {price}. Victoires en Arena (1re place) sur votre compte ou avec un pro. Paiement sécurisé et suivi en direct.",
    lead:
      "Un LoL Arena Boost vous apporte des victoires en Arena (1re place) sur League of Legends, jouées sur votre compte ou en duo avec un pro.",
  },
  'league-of-legends:champion-mastery': {
    h1: "LoL Champion Mastery Boost | Boost Maîtrise de Champion LoL",
    title: "LoL Champion Mastery Boost : maîtrise | LegendsBoost",
    description:
      "LoL Champion Mastery Boost : faites monter la maîtrise d'un champion League of Legends précis avec un booster Challenger. Suivi en direct.",
    lead:
      "Un LoL Champion Mastery Boost fait progresser la maîtrise d'un champion League of Legends précis, jusqu'au niveau de maîtrise que vous choisissez.",
  },
  'league-of-legends:coaching': {
    h1: "LoL Coaching | Coaching League of Legends en direct",
    title: "LoL Coaching : coach Challenger en direct | LegendsBoost",
    description:
      "LoL Coaching dès {price}. Coaching individuel en direct avec un coach Challenger : il analyse vos parties et vous donne un plan clair.",
    lead:
      "Coaching individuel en direct avec un coach Challenger : il vous regarde jouer, analyse vos parties et vous donne un plan clair pour progresser sur League of Legends.",
  },
  'valorant:rank-boost': {
    h1: "Valorant Rank Boost | Rank Boost VALORANT",
    title: "Valorant Rank Boost : montez de rang | LegendsBoost",
    description:
      "Valorant Rank Boost dès {price}. De votre rang compétitif actuel au rang visé, joué par un booster de haut rang. Solo ou Duo, suivi en direct.",
    lead:
      "Un Valorant Rank Boost amène votre compte de votre rang compétitif actuel au rang choisi. Un joueur de haut rang joue les parties à votre place, et vous suivez la progression en direct.",
  },
  'valorant:win-boost': {
    h1: "Valorant Win Boost | Win Boost VALORANT",
    title: "Valorant Win Boost : victoires en compétitif | LegendsBoost",
    description:
      "Valorant Win Boost dès {price}. Un nombre défini de victoires en compétitif, jouées par un booster de haut rang. Paiement sécurisé, suivi en direct.",
    lead:
      "Un Valorant Win Boost vous apporte un nombre défini de victoires en compétitif : un booster de haut rang joue sur votre compte jusqu'à obtenir toutes les victoires.",
  },
  'valorant:placement-boost': {
    h1: "Valorant Placement Boost | Placement Boost VALORANT",
    title: "Valorant Placement Boost : matchs de placement | LegendsBoost",
    description:
      "Valorant Placement Boost dès {price}. Vos matchs de placement en compétitif joués par un booster de haut rang, jusqu'à 5 par commande.",
    lead:
      "Avec un Valorant Placement Boost, un booster de haut rang joue vos matchs de placement en compétitif restants sur votre compte, jusqu'à 5 par commande.",
  },
  'valorant:unrated-matches': {
    h1: "Valorant Unrated Boost | Parties non classées VALORANT",
    title: "Valorant Unrated Boost : parties non classées | LegendsBoost",
    description:
      "Valorant Unrated Boost dès {price}. Parties non classées sur VALORANT jouées par un booster de haut rang. Paiement sécurisé, suivi en direct.",
    lead:
      "Un Valorant Unrated Boost vous offre des parties non classées sur VALORANT, jouées par un booster de haut rang, avec un suivi en direct de votre commande.",
  },
  'valorant:coaching': {
    h1: "Valorant Coaching | Coaching VALORANT en direct",
    title: "Valorant Coaching : coach de haut rang | LegendsBoost",
    description:
      "Valorant Coaching dès {price}. Coaching individuel en direct avec un coach de haut rang : visée, placement du viseur, utilitaires et game sense.",
    lead:
      "Coaching individuel en direct avec un coach de haut rang : il vous regarde jouer, analyse vos parties et travaille avec vous la visée, le placement du viseur, les utilitaires et le game sense.",
  },
  'teamfight-tactics:rank-boost': {
    h1: "TFT Rank Boost | Rank Boost Teamfight Tactics",
    title: "TFT Rank Boost : montez de rang | LegendsBoost",
    description:
      "TFT Rank Boost dès {price}. De votre rang TFT actuel au rang visé, joué par un booster Challenger. Paiement sécurisé, suivi en direct.",
    lead:
      "Un TFT Rank Boost amène votre compte de votre rang TFT actuel au rang visé. Un joueur Challenger joue vos parties classées, paliers et divisions suivent le classement de TFT, et vous suivez la progression en direct.",
  },
  'teamfight-tactics:win-boost': {
    h1: "TFT Win Boost | Win Boost Teamfight Tactics",
    title: "TFT Win Boost : victoires Teamfight Tactics | LegendsBoost",
    description:
      "TFT Win Boost dès {price}. Un nombre défini de victoires sur Teamfight Tactics, jouées par un booster Challenger. Suivi en direct.",
    lead:
      "Un TFT Win Boost vous apporte un nombre défini de victoires sur Teamfight Tactics : un booster Challenger joue sur votre compte jusqu'à obtenir toutes les victoires.",
  },
  'teamfight-tactics:placement-boost': {
    h1: "TFT Placement Boost | Placement Boost Teamfight Tactics",
    title: "TFT Placement Boost : matchs de placement | LegendsBoost",
    description:
      "TFT Placement Boost dès {price}. Vos matchs de placement joués par un booster Challenger, jusqu'à 5 par commande. Suivi en direct.",
    lead:
      "Avec un TFT Placement Boost, un booster Challenger joue vos matchs de placement Teamfight Tactics restants sur votre compte, jusqu'à 5 par commande, pour viser le meilleur rang de départ de la saison.",
  },
  'teamfight-tactics:double-up-boost': {
    h1: "TFT Double Up Boost | Double Up Boost Teamfight Tactics",
    title: "TFT Double Up Boost : montez en Double Up | LegendsBoost",
    description:
      "TFT Double Up Boost dès {price}. De votre rang Double Up actuel au rang visé, joué par un booster Challenger. Suivi en direct.",
    lead:
      "Un TFT Double Up Boost amène votre compte de votre rang Double Up actuel au rang choisi. Un booster Challenger joue des parties Double Up jusqu'à atteindre votre objectif.",
  },
  'teamfight-tactics:coaching': {
    h1: "TFT Coaching | Coaching Teamfight Tactics en direct",
    title: "TFT Coaching : coach Challenger en direct | LegendsBoost",
    description:
      "TFT Coaching dès {price}. Coaching individuel en direct avec un coach Challenger : il analyse vos parties et vous donne un plan clair.",
    lead:
      "Coaching individuel en direct avec un coach Challenger : il vous regarde jouer, analyse vos parties et vous donne un plan clair pour progresser sur Teamfight Tactics.",
  },
}

/**
 * Shared texts: "Challenger" on League of Legends, TFT and /games, "de haut
 * rang" on VALORANT, whose game page says "coach expérimenté" (PDF 50).
 */
export function sharedCopyFr(gameSlug: string | null, serviceSlug: string | null): SharedCopy {
  const word = gameSlug === 'valorant' ? 'de haut rang' : 'Challenger'
  const coach = gameSlug === 'valorant' && !serviceSlug ? 'expérimenté' : word
  return {
    about1: `Chez LegendsBoost, notre objectif va au-delà d’un rang plus élevé : nous voulons vous aider à jouer à votre meilleur niveau. Chaque commande est confiée à un booster ou coach ${word}, pour une progression fluide, bien préparée et qui en vaut la peine.`,
    guideStep3: `Un booster ou coach ${word} prend votre commande, généralement en moins d’une heure.`,
    soloText: `Un booster ${word} joue sur votre compte pendant votre absence. Vos identifiants sont chiffrés et seul votre booster peut les voir pendant une session. Mettez en pause quand vous voulez jouer.`,
    coachText: `Un coach ${coach} travaille avec vous en direct, en vocal avec partage d'écran, de 1 à 10 heures. Vous ne partagez jamais vos identifiants.`,
  }
}
