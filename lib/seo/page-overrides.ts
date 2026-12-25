/**
 * Hand-written SEO title and description for specific pages, in the owner's
 * own wording (2026-12-09), written for every language. They replace the
 * generated ones for that language only. The title is used as
 * is (no "| LegendsBoost" added). Keys: language, then the address without
 * the language prefix.
 */
type SeoText = { title: string; description: string };

const OVERRIDES: Record<string, Record<string, SeoText>> = {
  en: {
    // The home page owns "Safe League of Legends Boosting | Buy Cheap & Fast LoL Boost"
    // (messages Seo.homeTitle). Game pages aim at their own searches so the two never compete.
    "/games/league-of-legends": {
      title: "LoL Elo Boost: Rank, Win & Placement Boosting | LegendsBoost",
      description:
        "Climb in League of Legends with verified boosters: rank boost, net wins, placements, Arena, champion mastery and coaching. Solo or Duo, pause anytime.",
    },
    "/games/valorant": {
      title: "VALORANT Boost: Rank, Win & Unrated Boosting | LegendsBoost",
      description:
        "Reach your target VALORANT rank with verified boosters: rank boost, ranked wins, placements, unrated matches and coaching. Solo or Duo, pause anytime.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: Rank, Win & Double Up Boosting | LegendsBoost",
      description:
        "Climb the Teamfight Tactics ladder with verified boosters: rank boost, ranked wins, placements, Double Up and coaching. Secure payment, pause anytime.",
    },
  },
  fr: {
    "/games/league-of-legends": {
      title: "LoL Elo Boost : rang, victoires et placements | LegendsBoost",
      description:
        "LoL Elo Boost avec des boosters Challenger. Boost de rang, victoires, placements, Arena, maîtrise et coaching, en Solo ou Duo. Prix affiché tout de suite.",
    },
    "/games/valorant": {
      title: "Valorant Boost : service de boosting de rang | LegendsBoost",
      description:
        "Valorant boost avec des boosters de haut rang. Boost de rang, de victoires et de parties non classées, en Solo ou Duo. Prix affiché tout de suite.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost : rang, victoires et Double Up | LegendsBoost",
      description:
        "TFT boost avec des boosters Challenger. Boost de rang, victoires, placements, Double Up et coaching, en Solo ou Duo. Paiement sécurisé, prix affiché tout de suite.",
    },
  },
  es: {
    "/games/league-of-legends": {
      title: "LoL Elo Boost: rango, victorias y partidas | LegendsBoost",
      description:
        "LoL Elo Boost con boosters Challenger: rango, victorias, posicionamiento, Arena, maestría y coaching. Solo o Dúo, con pausa libre.",
    },
    "/games/valorant": {
      title: "Valorant Boost: sube de rango y gana partidas | LegendsBoost",
      description:
        "Valorant boost con boosters de rango alto: boost de rango, victorias, posicionamiento, partidas no competitivas y coaching. Solo o Dúo, con pausa libre.",
    },
    "/games/teamfight-tactics": {
      title: "Boost TFT: rango, victorias y Double Up | LegendsBoost",
      description:
        "TFT boost con boosters Challenger: boost de rango, victorias, posicionamiento, Double Up y coaching. Pago seguro y pausa libre.",
    },
  },
  de: {
    "/games/league-of-legends": {
      title: "LoL Elo Boost: Rang, Siege & Placements | LegendsBoost",
      description:
        "Steig in League of Legends mit Challenger-Boostern auf: Rank Boost, Siege, Placements, Arena, Meisterschaft und Coaching. Solo oder Duo, jederzeit pausierbar.",
    },
    "/games/valorant": {
      title: "VALORANT Boost: Rang, Siege & Unrated | LegendsBoost",
      description:
        "Steig in VALORANT auf mit Boostern mit hohem Rang: Rank Boost, Siege, Placements, Unrated und Coaching. Solo oder Duo, jederzeit pausierbar.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: Rang, Siege & Double Up | LegendsBoost",
      description:
        "Steig in Teamfight Tactics auf mit Challenger-Boostern: Rank Boost, Siege, Placements, Double Up und Coaching. Solo oder Duo, jederzeit pausierbar.",
    },
  },
  it: {
    "/games/league-of-legends": {
      title: "LoL Boost: rango, vittorie e piazzamenti | LegendsBoost",
      description:
        "LoL Boost con booster Challenger: rank boost, vittorie, piazzamenti, Arena, maestria e coaching. Solo o Duo, pausa quando vuoi.",
    },
    "/games/valorant": {
      title: "Valorant Boost: rango, vittorie e unrated | LegendsBoost",
      description:
        "Valorant boost con booster di alto rango: rank boost, vittorie, piazzamenti, partite non competitive e coaching. Solo o Duo, pausa quando vuoi.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: rango, vittorie e Double Up | LegendsBoost",
      description:
        "TFT boost con booster Challenger: rank boost, vittorie, piazzamenti, Double Up e coaching. Pagamento sicuro e pausa quando vuoi.",
    },
  },
  sv: {
    "/games/league-of-legends": {
      title: "LoL Boost: rank, vinster & placeringar | LegendsBoost",
      description:
        "LoL Boost med Challenger-boosters: rank boost, vinster, placeringar, Arena, champion mastery och coaching. Solo eller Duo, pausa när du vill.",
    },
    "/games/valorant": {
      title: "VALORANT Boost: rank, vinster & unrated | LegendsBoost",
      description:
        "Nå din målrank i VALORANT med verifierade boosters: rank boost, vinster, placeringar, unrated-matcher och coaching. Solo eller Duo, pausa när du vill.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: rank, vinster & Double Up | LegendsBoost",
      description:
        "TFT boost med Challenger-boosters: rank boost, vinster, placeringar, Double Up och coaching. Säker betalning och pausa när du vill.",
    },
  },
  nb: {
    "/games/league-of-legends": {
      title: "LoL Boost: rank, seire og plasseringer | LegendsBoost",
      description:
        "LoL Boost med Challenger-boostere: rank boost, seire, plasseringer, Arena, champion mastery og coaching. Solo eller Duo, pause når du vil.",
    },
    "/games/valorant": {
      title: "VALORANT Boost: rank, seire og unrated | LegendsBoost",
      description:
        "Valorant boost med boostere med høy rank: rank boost, seire, plasseringer, urangerte kamper og coaching. Solo eller Duo, pause når du vil.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: rank, seire og Double Up | LegendsBoost",
      description:
        "TFT boost med Challenger-boostere: rank boost, seire, plasseringer, Double Up og coaching. Sikker betaling og pause når du vil.",
    },
  },
  ar: {
    "/games/league-of-legends": {
      title: "LoL Boost: الرتبة والانتصارات والتصنيف | LegendsBoost",
      description:
        "LoL Boost مع بوسترز Challenger: بوست الرتبة والانتصارات ومباريات التصنيف وArena والإتقان والتدريب. فردي أو ثنائي، مع إيقاف مؤقت متى شئت.",
    },
    "/games/valorant": {
      title: "Valorant Boost: الرتبة والانتصارات وغير المصنّفة | LegendsBoost",
      description:
        "Valorant Boost مع معزّزين برتبة عالية: بوست الرتبة والانتصارات ومباريات التصنيف والمباريات غير المصنّفة والتدريب. فردي أو ثنائي، مع إيقاف مؤقت متى شئت.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: الرتبة والانتصارات وDouble Up | LegendsBoost",
      description:
        "TFT Boost مع بوسترز Challenger: بوست الرتبة والانتصارات ومباريات التصنيف وDouble Up والتدريب. دفع آمن وإيقاف مؤقت متى شئت.",
    },
  },
};

export function seoOverride(locale: string, path: string): SeoText | undefined {
  return OVERRIDES[locale]?.[path];
}
