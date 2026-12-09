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
      title: "Boost Elo LoL : rang, victoires et placements | LegendsBoost",
      description:
        "Montez sur League of Legends avec des boosters vérifiés : boost de rang, victoires, placements, Arène, maîtrise et coaching. Solo ou Duo, pause libre.",
    },
    "/games/valorant": {
      title: "Boost VALORANT : rang, victoires et non classées | LegendsBoost",
      description:
        "Atteignez votre rang VALORANT avec des boosters vérifiés : boost de rang, victoires, placements, parties non classées et coaching. Solo ou Duo.",
    },
    "/games/teamfight-tactics": {
      title: "Boost TFT : rang, victoires et Double Up | LegendsBoost",
      description:
        "Montez dans le classement Teamfight Tactics avec des boosters vérifiés : boost de rang, victoires, placements, Double Up et coaching. Paiement sécurisé.",
    },
  },
  es: {
    "/games/league-of-legends": {
      title: "Elo Boost LoL: sube de rango y gana partidas | LegendsBoost",
      description:
        "Sube en League of Legends con boosters verificados: boost de rango, victorias, posicionamiento, Arena, maestría y coaching. Solo o Duo, pausa cuando quieras.",
    },
    "/games/valorant": {
      title: "Boost VALORANT: sube de rango y gana partidas | LegendsBoost",
      description:
        "Alcanza tu rango en VALORANT con boosters verificados: boost de rango, victorias, posicionamiento, partidas no clasificatorias y coaching. Solo o Duo.",
    },
    "/games/teamfight-tactics": {
      title: "Boost TFT: rango, victorias y Double Up | LegendsBoost",
      description:
        "Sube en Teamfight Tactics con boosters verificados: boost de rango, victorias, posicionamiento, Double Up y coaching. Pago seguro y pausa cuando quieras.",
    },
  },
  de: {
    "/games/league-of-legends": {
      title: "LoL Elo Boost: Rang, Siege & Placements | LegendsBoost",
      description:
        "Steig in League of Legends mit verifizierten Boostern auf: Rank Boost, Siege, Placements, Arena, Meisterschaft und Coaching. Solo oder Duo, pausierbar.",
    },
    "/games/valorant": {
      title: "VALORANT Boost: Rang, Siege & Unrated | LegendsBoost",
      description:
        "Erreiche deinen VALORANT-Zielrang mit verifizierten Boostern: Rank Boost, Siege, Placements, ungewertete Matches und Coaching. Solo oder Duo.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: Rang, Siege & Double Up | LegendsBoost",
      description:
        "Steig in Teamfight Tactics mit verifizierten Boostern auf: Rank Boost, Siege, Placements, Double Up und Coaching. Sichere Zahlung, jederzeit pausierbar.",
    },
  },
  it: {
    "/games/league-of-legends": {
      title: "Elo Boost LoL: rango, vittorie e piazzamenti | LegendsBoost",
      description:
        "Sali su League of Legends con booster verificati: rank boost, vittorie, piazzamenti, Arena, maestria e coaching. Solo o Duo, pausa quando vuoi.",
    },
    "/games/valorant": {
      title: "Boost VALORANT: rango, vittorie e unrated | LegendsBoost",
      description:
        "Raggiungi il tuo rango VALORANT con booster verificati: rank boost, vittorie, piazzamenti, partite non classificate e coaching. Solo o Duo.",
    },
    "/games/teamfight-tactics": {
      title: "Boost TFT: rango, vittorie e Double Up | LegendsBoost",
      description:
        "Sali in classificata su Teamfight Tactics con booster verificati: rank boost, vittorie, piazzamenti, Double Up e coaching. Pagamento sicuro.",
    },
  },
  sv: {
    "/games/league-of-legends": {
      title: "LoL Elo Boost: rank, vinster & placeringar | LegendsBoost",
      description:
        "Klättra i League of Legends med verifierade boosters: rank boost, vinster, placeringar, Arena, champion mastery och coaching. Solo eller Duo.",
    },
    "/games/valorant": {
      title: "VALORANT Boost: rank, vinster & unrated | LegendsBoost",
      description:
        "Nå din målrank i VALORANT med verifierade boosters: rank boost, vinster, placeringar, unrated-matcher och coaching. Solo eller Duo, pausa när du vill.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: rank, vinster & Double Up | LegendsBoost",
      description:
        "Klättra på rankingstegen i Teamfight Tactics med verifierade boosters: rank boost, vinster, placeringar, Double Up och coaching. Säker betalning.",
    },
  },
  nb: {
    "/games/league-of-legends": {
      title: "LoL Elo Boost: rank, seire og plasseringer | LegendsBoost",
      description:
        "Klatre i League of Legends med verifiserte boostere: rank boost, seire, plasseringer, Arena, champion mastery og coaching. Solo eller Duo, pause når du vil.",
    },
    "/games/valorant": {
      title: "VALORANT Boost: rank, seire og unrated | LegendsBoost",
      description:
        "Nå målranken din i VALORANT med verifiserte boostere: rank boost, seire, plasseringer, unrated-kamper og coaching. Solo eller Duo, pause når du vil.",
    },
    "/games/teamfight-tactics": {
      title: "TFT Boost: rank, seire og Double Up | LegendsBoost",
      description:
        "Klatre på rangstigen i Teamfight Tactics med verifiserte boostere: rank boost, seire, plasseringer, Double Up og coaching. Trygg betaling.",
    },
  },
  ar: {
    "/games/league-of-legends": {
      title: "بوست إيلو LoL: الرتبة والانتصارات والتصنيف | LegendsBoost",
      description:
        "تقدّم في League of Legends مع معزّزين موثّقين: بوست الرتبة والانتصارات ومباريات التصنيف وArena والإتقان والتدريب. فردي أو Duo، مع إيقاف مؤقت متى شئت.",
    },
    "/games/valorant": {
      title: "بوست VALORANT: الرتبة والانتصارات وغير المصنّفة | LegendsBoost",
      description:
        "اوصل إلى رتبتك في VALORANT مع معزّزين موثّقين: بوست الرتبة والانتصارات ومباريات التصنيف والمباريات غير المصنّفة والتدريب. فردي أو Duo.",
    },
    "/games/teamfight-tactics": {
      title: "بوست TFT: الرتبة والانتصارات وDouble Up | LegendsBoost",
      description:
        "تقدّم في تصنيف Teamfight Tactics مع معزّزين موثّقين: بوست الرتبة والانتصارات ومباريات التصنيف وDouble Up والتدريب. دفع آمن.",
    },
  },
};

export function seoOverride(locale: string, path: string): SeoText | undefined {
  return OVERRIDES[locale]?.[path];
}
