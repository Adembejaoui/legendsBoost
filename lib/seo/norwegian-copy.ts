import type { PageCopy, SharedCopy } from './english-copy'

/**
 * Norwegian page texts from the client's on-page SEO PDFs 141-163 (2026-12-25):
 * H1, meta title, meta description and the intro right under the H1 ("lead").
 * Same rules as lib/seo/english-copy.ts, which picks the language. The home
 * page (PDF 141) is in lib/content/home/nb.json and messages/nb.json, the All
 * Games page (PDF 145) in messages/nb.json, and the titles and descriptions of
 * the game pages in lib/seo/page-overrides.ts.
 */

export const GAME_COPY_NB: Record<string, PageCopy> = {
  valorant: {
    h1: "Valorant Boost | Boostingtjenester for VALORANT",
    lead:
      "Skjerp forspranget på hele den kompetitive stigen med vår Valorant boost-tjeneste. Velg rank boost, seire eller urangerte kamper: hver tjeneste viser startprisen, og rank, valg og ekstra velger du i neste steg.",
  },
  'league-of-legends': {
    h1: "LoLBoost & LoL Boost | Boostingtjenester for League of Legends",
    lead:
      "Støtte i rangerte kamper i hver fase av klatringen, med vår LoL boost-tjeneste (LoLBoost). Velg rank boost, seire, plasseringer, Arena eller champion mastery: hver tjeneste viser startprisen, og rank, valg og ekstra velger du i neste steg.",
  },
  'teamfight-tactics': {
    h1: "TFT Boost | Boostingtjenester for Teamfight Tactics",
    lead:
      "Ta smartere valg og nå neste nivå med vår TFT boost-tjeneste. Velg rank boost, seire, plasseringer eller Double Up: hver tjeneste viser startprisen, og rank, valg og ekstra velger du i neste steg.",
  },
}

export const SERVICE_COPY_NB: Record<string, PageCopy> = {
  'league-of-legends:rank-boost': {
    h1: "LoL Rank Boost | Rankboost League of Legends",
    title: "LoL Rank Boost: klatre trygt i rank | LegendsBoost",
    description:
      "LoL Rank Boost fra {price}. Fra nåværende rank til målrank, spilt av en Challenger-booster. Solo eller Duo, sikker betaling og live-sporing.",
    lead:
      "En LoL Rank Boost (også kalt elo boost) tar kontoen din fra nåværende rank i League of Legends til ønsket rank, divisjon for divisjon. En Challenger-booster spiller kampene, og du følger fremgangen live.",
  },
  'league-of-legends:placement-boost': {
    h1: "LoL Placement Boost | Plasseringsboost League of Legends",
    title: "LoL Placement Boost: plasseringskamper | LegendsBoost",
    description:
      "LoL Placement Boost fra {price}. Plasseringskampene dine ved starten av sesongen, spilt av en Challenger-booster. Følg bestillingen live.",
    lead:
      "Plasseringskampene avgjør hvor den rangerte sesongen din starter. Med en LoL Placement Boost spiller en Challenger-booster de gjenværende kampene dine, opptil 5 per bestilling, så du starter på best mulig rank.",
  },
  'league-of-legends:level-boost': {
    h1: "LoL Level Boost | LoL-nivåboost",
    title: "LoL Level Boost: level opp raskt | LegendsBoost",
    description:
      "LoL Level Boost fra {price}. Kontoen din levles opp fra nåværende nivå til nivået du ønsker (nivå 30 låser opp rangert). Sikker betaling.",
    lead:
      "En LoL Level Boost levler opp League of Legends-kontoen din fra nåværende nivå til nivået du ønsker. Nivå 30 låser opp rangert, og du følger bestillingen live.",
  },
  'league-of-legends:normal-matches': {
    h1: "LoL Normal Games Boost | LoL-boost for vanlige kamper",
    title: "LoL Normal Games Boost: vanlige kamper | LegendsBoost",
    description:
      "LoL Normal Games Boost fra {price}. Vanlige (urangerte) kamper eller seire i League of Legends med valgfri spillmodus. Følg bestillingen live.",
    lead:
      "En LoL Normal Games Boost gir deg vanlige (urangerte) kamper eller seire i League of Legends, med valgfrie ønsker om spillmodus.",
  },
  'league-of-legends:win-boost': {
    h1: "LoL Net Win Boost | Nettoseiersboost League of Legends",
    title: "LoL Net Win Boost: rangerte nettoseire | LegendsBoost",
    description:
      "LoL Net Win Boost fra {price}. Et bestemt antall rangerte nettoseire, spilt av en Challenger-booster. Sikker betaling og live-sporing.",
    lead:
      "En LoL Net Win Boost gir deg et bestemt antall rangerte nettoseire i League of Legends: en Challenger-booster spiller på kontoen din til målet er nådd.",
  },
  'league-of-legends:arena-boost': {
    h1: "LoL Arena Boost | LoL Arena-boost",
    title: "LoL Arena Boost: førsteplasser | LegendsBoost",
    description:
      "LoL Arena Boost fra {price}. Seire i Arena-modus (førsteplasser) på kontoen din eller sammen med en proff. Sikker betaling og live-sporing.",
    lead:
      "En LoL Arena Boost gir deg seire i Arena-modus (førsteplasser) i League of Legends, på kontoen din eller sammen med en proff.",
  },
  'league-of-legends:champion-mastery': {
    h1: "LoL Champion Mastery Boost | LoL-boost for Champion Mastery",
    title: "LoL Champion Mastery Boost: mastery | LegendsBoost",
    description:
      "LoL Champion Mastery Boost fra {price}. Få opp mesternivået på en bestemt champion i League of Legends med en Challenger-booster. Følg bestillingen live.",
    lead:
      "Med en LoL Champion Mastery Boost velger du en champion og mastery-nivået du vil ha. En Challenger-booster spiller den championen på kontoen din til nivået er nådd, så du får mastery-belønningene uten grinden.",
  },
  'league-of-legends:coaching': {
    h1: "LoL Coaching | LoL-coaching live",
    title: "LoL Coaching: Challenger-coach live | LegendsBoost",
    description:
      "LoL Coaching fra {price}. Live-coaching én-til-én med en Challenger-coach: går gjennom kampene dine og gir deg en klar plan for å klatre.",
    lead:
      "Live-coaching én-til-én med en Challenger-coach: de ser deg spille, går gjennom kampene dine og gir deg en klar plan for å klatre i League of Legends.",
  },
  'valorant:rank-boost': {
    h1: "Valorant Rank Boost | Rankboost VALORANT",
    title: "Valorant Rank Boost: klatre i rank | LegendsBoost",
    description:
      "Valorant Rank Boost fra {price}. Fra nåværende kompetitive rank til målrank, spilt av en booster med høy rank. Solo eller Duo, live-sporing.",
    lead:
      "En Valorant Rank Boost tar kontoen din fra nåværende kompetitive rank i VALORANT til ønsket rank, etter VALORANTs kompetitive system. En spiller med høy rank spiller kampene, så du slipper grinden.",
  },
  'valorant:win-boost': {
    h1: "Valorant Win Boost | Seiersboost VALORANT",
    title: "Valorant Win Boost: kompetitive seire | LegendsBoost",
    description:
      "Valorant Win Boost fra {price}. Et bestemt antall kompetitive seire, spilt av en booster med høy rank. Sikker betaling og live-sporing.",
    lead:
      "Med en Valorant Win Boost bestiller du de kompetitive seirene du trenger, og en booster med høy rank spiller på kontoen din til de er klare.",
  },
  'valorant:placement-boost': {
    h1: "Valorant Placement Boost | Plasseringsboost VALORANT",
    title: "Valorant Placement Boost: plasseringer | LegendsBoost",
    description:
      "Valorant Placement Boost fra {price}. Plasseringskampene dine i kompetitiv, spilt av en booster med høy rank, opptil 5 per bestilling.",
    lead:
      "Plasseringskampene setter startrankene din. Med en Valorant Placement Boost spiller en booster med høy rank de gjenværende kompetitive plasseringskampene dine på kontoen din, opptil 5 per bestilling.",
  },
  'valorant:unrated-matches': {
    h1: "Valorant Unrated Boost | Urangerte kamper VALORANT",
    title: "Valorant Unrated Boost: urangerte kamper | LegendsBoost",
    description:
      "Valorant Unrated Boost fra {price}. Urangerte kamper i VALORANT spilt av en booster med høy rank. Sikker betaling og live-sporing.",
    lead:
      "En Valorant Unrated Boost gir deg urangerte kamper i VALORANT, spilt av en booster med høy rank, med live-sporing av bestillingen.",
  },
  'valorant:coaching': {
    h1: "Valorant Coaching | VALORANT-coaching live",
    title: "Valorant Coaching: coach med høy rank | LegendsBoost",
    description:
      "Valorant Coaching fra {price}. Live-coaching én-til-én med en coach med høy rank: går gjennom kampene dine og gir deg en klar plan for å klatre.",
    lead:
      "Live-coaching én-til-én med en coach med høy rank: de ser deg spille, går gjennom kampene dine og gir deg en klar plan for å klatre i VALORANT.",
  },
  'teamfight-tactics:rank-boost': {
    h1: "TFT Rank Boost | Rankboost Teamfight Tactics",
    title: "TFT Rank Boost: klatre i rank | LegendsBoost",
    description:
      "TFT Rank Boost fra {price}. Fra nåværende TFT-rank til målrank, spilt av en Challenger-booster. Sikker betaling og live-sporing.",
    lead:
      "En TFT Rank Boost tar kontoen din fra nåværende rank i TFT til ønsket rank. En Challenger-spiller spiller de rangerte kampene dine med sterke komposisjoner og god økonomi.",
  },
  'teamfight-tactics:win-boost': {
    h1: "TFT Win Boost | Seiersboost Teamfight Tactics",
    title: "TFT Win Boost: seire i TFT | LegendsBoost",
    description:
      "TFT Win Boost fra {price}. Et bestemt antall seire i Teamfight Tactics, spilt av en Challenger-booster. Følg bestillingen live.",
    lead:
      "Med en TFT Win Boost bestiller du antall Teamfight Tactics-seire du trenger, og en Challenger-booster spiller på kontoen din til de er klare.",
  },
  'teamfight-tactics:placement-boost': {
    h1: "TFT Placement Boost | Plasseringsboost Teamfight Tactics",
    title: "TFT Placement Boost: plasseringskamper | LegendsBoost",
    description:
      "TFT Placement Boost fra {price}. Plasseringskampene dine spilt av en Challenger-booster, opptil 5 per bestilling. Følg bestillingen live.",
    lead:
      "Med en TFT Placement Boost spiller en Challenger-booster de gjenværende plasseringskampene dine i Teamfight Tactics på kontoen din, opptil 5 per bestilling, så sesongen starter på best mulig rank.",
  },
  'teamfight-tactics:double-up-boost': {
    h1: "TFT Double Up Boost | Double Up-boost Teamfight Tactics",
    title: "TFT Double Up Boost: klatre i Double Up | LegendsBoost",
    description:
      "TFT Double Up Boost fra {price}. Klatre på Double Up-stigen fra nåværende rank til målrank med en Challenger-booster. Live-sporing.",
    lead:
      "En TFT Double Up Boost løfter Double Up-ranken din fra nåværende rank til ønsket rank. En Challenger-booster spiller Double Up-kamper til målet er nådd, og divisjonene håndteres automatisk.",
  },
  'teamfight-tactics:coaching': {
    h1: "TFT Coaching | TFT-coaching live",
    title: "TFT Coaching: Challenger-coach live | LegendsBoost",
    description:
      "TFT Coaching fra {price}. Live-coaching én-til-én med en Challenger-coach: går gjennom kampene dine og gir deg en klar plan for å klatre.",
    lead:
      "Live-coaching én-til-én med en Challenger-coach: de ser deg spille, går gjennom kampene dine og gir deg en klar plan for å klatre i Teamfight Tactics.",
  },
}

/** Shared texts: "Challenger" on League of Legends and TFT, "med høy rank" on VALORANT and /games. */
export function sharedCopyNb(gameSlug: string | null): SharedCopy {
  const highRank = gameSlug === null || gameSlug === 'valorant'
  const both = highRank ? 'booster eller coach med høy rank' : 'Challenger-booster eller Challenger-coach'
  const booster = highRank ? 'booster med høy rank' : 'Challenger-booster'
  const coach = highRank ? 'coach med høy rank' : 'Challenger-coach'
  return {
    about1: `Hos LegendsBoost handler det om mer enn en høyere rank: vi vil hjelpe deg å spille på ditt beste. Hver bestilling håndteres av en ${both}, så klatringen blir smidig, godt planlagt og verdt det.`,
    guideStep3: `En ${both} tar bestillingen din, vanligvis innen en time.`,
    soloText: `En ${booster} spiller på kontoen din mens du er borte. Innloggingen din er kryptert, og bare boosteren din kan se den under en økt. Sett på pause når du vil spille.`,
    coachText: `En ${coach} jobber med deg live med tale og skjermdeling, 1 til 10 timer. Du deler aldri innloggingen din.`,
  }
}
