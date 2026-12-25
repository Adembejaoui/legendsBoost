import type { PageCopy, SharedCopy } from './english-copy'

/**
 * Swedish page texts from the client's on-page SEO PDFs 118-140 (2026-12-25):
 * H1, meta title, meta description and the intro right under the H1 ("lead").
 * Same rules as lib/seo/english-copy.ts, which picks the language. The home
 * page (PDF 118) is in lib/content/home/sv.json and messages/sv.json, the All
 * Games page (PDF 122) in messages/sv.json, and the titles and descriptions of
 * the game pages in lib/seo/page-overrides.ts.
 *
 * PDFs 119, 125, 128, 130 and 134 were not delivered: the VALORANT game page
 * and LoL level, Arena, LoL coaching and VALORANT unrated have texts we wrote
 * in the same style (2026-12-25). Replace them if those PDFs arrive.
 */

export const GAME_COPY_SV: Record<string, PageCopy> = {
  valorant: {
    h1: "Valorant Boost | Boostingtjänster för VALORANT",
    lead:
      "Vässa ditt försprång på hela competitive-stegen med vår Valorant boost-tjänst. Välj rank boost, vinster eller orankade matcher: varje tjänst visar sitt startpris och rank, tillval och extra väljer du i nästa steg.",
  },
  'league-of-legends': {
    h1: "LoL Boost | Boostingtjänster för League of Legends",
    lead:
      "Stöd i rankat i varje steg av din klättring, med vår LoL boost-tjänst. Välj rank boost, vinster, placeringar, Arena eller champion mastery: varje tjänst visar sitt startpris och rank, tillval och extra väljer du i nästa steg.",
  },
  'teamfight-tactics': {
    h1: "TFT Boost | Boostingtjänster för Teamfight Tactics",
    lead:
      "Gör smartare drag och nå nästa nivå med vår TFT boost-tjänst. Välj rank boost, vinster, placeringar eller Double Up: varje tjänst visar sitt startpris och rank, tillval och extra väljer du i nästa steg.",
  },
}

export const SERVICE_COPY_SV: Record<string, PageCopy> = {
  'league-of-legends:rank-boost': {
    h1: "LoL Rank Boost | Rankboost League of Legends",
    title: "LoL Rank Boost: klättra säkert i rank | LegendsBoost",
    description:
      "LoL Rank Boost från {price}. Från din nuvarande rank till en målrank, spelad av en Challenger-booster. Solo eller Duo, säker betalning och live-spårning.",
    lead:
      "En LoL Rank Boost tar ditt konto från din nuvarande rank i League of Legends till en målrank. En Challenger-booster spelar dina matcher, nivåer och divisioner följer LoL:s ranksystem, och du följer framstegen live.",
  },
  'league-of-legends:placement-boost': {
    h1: "LoL Placement Boost | Placeringsboost League of Legends",
    title: "LoL Placement Boost: placeringsmatcher | LegendsBoost",
    description:
      "LoL Placement Boost från {price}. Dina placeringsmatcher i början av säsongen, spelade av en Challenger-booster. Följ din beställning live.",
    lead:
      "Dina placeringsmatcher avgör var din rankade säsong börjar. Med en LoL Placement Boost spelar en Challenger-booster dina återstående matcher, upp till 5 per beställning, för bästa möjliga startrank.",
  },
  'league-of-legends:level-boost': {
    h1: "LoL Level Boost | LoL-nivåboost",
    title: "LoL Level Boost: levla upp snabbt | LegendsBoost",
    description:
      "LoL Level Boost från {price}. Ditt konto levlas upp från nuvarande nivå till den nivå du vill ha (nivå 30 låser upp rankat). Säker betalning.",
    lead:
      "En LoL Level Boost levlar upp ditt League of Legends-konto från nuvarande nivå till den nivå du vill ha. Nivå 30 låser upp rankat, och du följer beställningen live.",
  },
  'league-of-legends:normal-matches': {
    h1: "LoL Normal Games Boost | LoL-boost för vanliga matcher",
    title: "LoL Normal Games Boost: vanliga matcher | LegendsBoost",
    description:
      "LoL Normal Games Boost från {price}. Vanliga (orankade) matcher eller vinster i League of Legends med valfria spellägen. Följ din beställning live.",
    lead:
      "En LoL Normal Games Boost ger dig vanliga (orankade) matcher eller vinster i League of Legends, med valfria önskemål om spelläge.",
  },
  'league-of-legends:win-boost': {
    h1: "LoL Net Win Boost | Nettovinstboost League of Legends",
    title: "LoL Net Win Boost: rankade nettovinster | LegendsBoost",
    description:
      "LoL Net Win Boost från {price}. Ett bestämt antal rankade nettovinster, spelade av en Challenger-booster. Säker betalning och live-spårning.",
    lead:
      "En LoL Net Win Boost ger dig ett bestämt antal rankade nettovinster i League of Legends: en Challenger-booster spelar på ditt konto tills målet är nått.",
  },
  'league-of-legends:arena-boost': {
    h1: "LoL Arena Boost | LoL Arena-boost",
    title: "LoL Arena Boost: förstaplatser | LegendsBoost",
    description:
      "LoL Arena Boost från {price}. Vinster i Arena-läget (förstaplatser) på ditt konto eller tillsammans med ett proffs. Säker betalning och live-spårning.",
    lead:
      "En LoL Arena Boost ger dig vinster i Arena-läget (förstaplatser) i League of Legends, på ditt konto eller tillsammans med ett proffs.",
  },
  'league-of-legends:champion-mastery': {
    h1: "LoL Champion Mastery Boost | LoL-boost för Champion Mastery",
    title: "LoL Champion Mastery Boost: mastery | LegendsBoost",
    description:
      "LoL Champion Mastery Boost från {price}. Höj mästarnivån på en viss champion i League of Legends med en Challenger-booster. Följ beställningen live.",
    lead:
      "En LoL Champion Mastery Boost höjer mästarnivån på en viss champion i League of Legends till den nivå du väljer.",
  },
  'league-of-legends:coaching': {
    h1: "LoL Coaching | LoL-coaching live",
    title: "LoL Coaching: Challenger-coach live | LegendsBoost",
    description:
      "LoL Coaching från {price}. Live-coaching ett-mot-ett med en Challenger-coach: går igenom dina matcher och ger dig en tydlig plan för att klättra.",
    lead:
      "Live-coaching ett-mot-ett med en Challenger-coach: hen ser dig spela, går igenom dina matcher och ger dig en tydlig plan för att klättra i League of Legends.",
  },
  'valorant:rank-boost': {
    h1: "Valorant Rank Boost | Rankboost VALORANT",
    title: "Valorant Rank Boost: klättra i rank | LegendsBoost",
    description:
      "Valorant Rank Boost från {price}. Från din nuvarande competitive-rank till en målrank, spelad av en booster med hög rank. Solo eller Duo, live-spårning.",
    lead:
      "En Valorant Rank Boost tar ditt konto från din nuvarande competitive-rank till den rank du väljer, enligt VALORANTs rankade system. En spelare med hög rank spelar matcherna så att du slipper grinden.",
  },
  'valorant:win-boost': {
    h1: "Valorant Win Boost | Vinstboost VALORANT",
    title: "Valorant Win Boost: vinster i competitive | LegendsBoost",
    description:
      "Valorant Win Boost från {price}. Ett bestämt antal vinster i competitive, spelade av en booster med hög rank. Säker betalning och live-spårning.",
    lead:
      "Med en Valorant Win Boost beställer du de vinster i competitive du behöver, och en booster med hög rank spelar på ditt konto tills de är klara. Bara vinster räknas.",
  },
  'valorant:placement-boost': {
    h1: "Valorant Placement Boost | Placeringsboost VALORANT",
    title: "Valorant Placement Boost: placeringsmatcher | LegendsBoost",
    description:
      "Valorant Placement Boost från {price}. Dina placeringsmatcher i competitive, spelade av en booster med hög rank, upp till 5 per beställning.",
    lead:
      "Med en Valorant Placement Boost spelar en booster med hög rank dina återstående placeringsmatcher i competitive på ditt konto, upp till 5 per beställning.",
  },
  'valorant:unrated-matches': {
    h1: "Valorant Unrated Boost | Orankade matcher VALORANT",
    title: "Valorant Unrated Boost: orankade matcher | LegendsBoost",
    description:
      "Valorant Unrated Boost från {price}. Orankade matcher i VALORANT, spelade av en booster med hög rank. Säker betalning och live-spårning.",
    lead:
      "En Valorant Unrated Boost ger dig orankade matcher i VALORANT, spelade av en booster med hög rank, med live-spårning av beställningen.",
  },
  'valorant:coaching': {
    h1: "Valorant Coaching | VALORANT-coaching live",
    title: "Valorant Coaching: coach med hög rank | LegendsBoost",
    description:
      "Valorant Coaching från {price}. Live-coaching ett-mot-ett med en coach med hög rank: går igenom dina matcher och ger dig en tydlig plan.",
    lead:
      "Live-coaching ett-mot-ett med en coach med hög rank: hen ser dig spela, går igenom dina matcher och ger dig en tydlig plan för att klättra i VALORANT.",
  },
  'teamfight-tactics:rank-boost': {
    h1: "TFT Rank Boost | Rankboost Teamfight Tactics",
    title: "TFT Rank Boost: klättra i rank | LegendsBoost",
    description:
      "TFT Rank Boost från {price}. Från din nuvarande TFT-rank till en målrank, spelad av en Challenger-booster. Säker betalning och live-spårning.",
    lead:
      "En TFT Rank Boost tar ditt konto från din nuvarande TFT-rank till en målrank. En Challenger-spelare spelar dina rankade matcher med starka kompositioner och bra ekonomi.",
  },
  'teamfight-tactics:win-boost': {
    h1: "TFT Win Boost | Vinstboost Teamfight Tactics",
    title: "TFT Win Boost: vinster i TFT | LegendsBoost",
    description:
      "TFT Win Boost från {price}. Ett bestämt antal vinster i Teamfight Tactics, spelade av en Challenger-booster. Följ beställningen live.",
    lead:
      "Med en TFT Win Boost beställer du det antal Teamfight Tactics-vinster du behöver, och en Challenger-booster spelar på ditt konto tills de är klara.",
  },
  'teamfight-tactics:placement-boost': {
    h1: "TFT Placement Boost | Placeringsboost Teamfight Tactics",
    title: "TFT Placement Boost: placeringsmatcher | LegendsBoost",
    description:
      "TFT Placement Boost från {price}. Dina placeringsmatcher spelade av en Challenger-booster, upp till 5 per beställning. Följ beställningen live.",
    lead:
      "Med en TFT Placement Boost spelar en Challenger-booster dina återstående placeringsmatcher i Teamfight Tactics på ditt konto, upp till 5 per beställning, så att säsongen börjar med bästa möjliga rank.",
  },
  'teamfight-tactics:double-up-boost': {
    h1: "TFT Double Up Boost | Double Up-boost Teamfight Tactics",
    title: "TFT Double Up Boost: klättra i Double Up | LegendsBoost",
    description:
      "TFT Double Up Boost från {price}. Klättra på Double Up-stegen från din nuvarande rank till en målrank med en Challenger-booster. Live-spårning.",
    lead:
      "En TFT Double Up Boost tar ditt konto från din nuvarande Double Up-rank till den rank du väljer. En Challenger-booster spelar Double Up-matcher tills du når ditt mål.",
  },
  'teamfight-tactics:coaching': {
    h1: "TFT Coaching | TFT-coaching live",
    title: "TFT Coaching: Challenger-coach live | LegendsBoost",
    description:
      "TFT Coaching från {price}. Live-coaching ett-mot-ett med en Challenger-coach: går igenom dina matcher och ger dig en tydlig plan för att klättra.",
    lead:
      "Live-coaching ett-mot-ett med en Challenger-coach: hen ser dig spela, går igenom dina matcher och ger dig en tydlig plan för att klättra i Teamfight Tactics.",
  },
}

/**
 * Shared texts: "Challenger" on League of Legends and TFT, "med hög rank" on
 * VALORANT and /games.
 */
export function sharedCopySv(gameSlug: string | null): SharedCopy {
  const highRank = gameSlug === null || gameSlug === 'valorant'
  const both = highRank ? 'booster eller coach med hög rank' : 'Challenger-booster eller Challenger-coach'
  const booster = highRank ? 'booster med hög rank' : 'Challenger-booster'
  const coach = highRank ? 'coach med hög rank' : 'Challenger-coach'
  return {
    about1: `På LegendsBoost handlar det om mer än en högre rank: vi vill hjälpa dig att spela på din bästa nivå. Varje beställning sköts av en ${both}, så att din klättring blir smidig, välplanerad och värd det.`,
    guideStep3: `En ${both} tar din beställning, oftast inom en timme.`,
    soloText: `En ${booster} spelar på ditt konto medan du är borta. Dina inloggningsuppgifter är krypterade och bara din booster kan se dem under en session. Pausa när du vill spela.`,
    coachText: `En ${coach} jobbar med dig live via röst och skärmdelning, 1 till 10 timmar. Du delar aldrig dina inloggningsuppgifter.`,
  }
}
