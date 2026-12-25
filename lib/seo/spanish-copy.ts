import type { PageCopy, SharedCopy } from './english-copy'

/**
 * Spanish page texts from the client's on-page SEO PDFs 72-94 (2026-12-25):
 * H1, meta title, meta description and the intro right under the H1 ("lead").
 * Same rules as lib/seo/english-copy.ts, which picks the language. The home
 * page (PDF 72) is in lib/content/home/es.json and messages/es.json, the All
 * Games page (PDF 76) in messages/es.json, and the titles and descriptions of
 * the game pages in lib/seo/page-overrides.ts.
 */

export const GAME_COPY_ES: Record<string, PageCopy> = {
  valorant: {
    h1: "Valorant Boost | Servicios de boosting de VALORANT",
    lead:
      "Toma ventaja en toda la escalera competitiva con nuestro servicio de Valorant boost. Elige un boost de rango, de victorias o de partidas no competitivas: cada servicio muestra su precio de partida y en el siguiente paso ajustas tu rango, tus opciones y tus extras.",
  },
  'league-of-legends': {
    h1: "LoL Elo Boost | Servicios de boosting de League of Legends",
    lead:
      "Acompañamiento clasificatorio en cada etapa de tu subida, con nuestro servicio de LoL Elo Boost y de boosting LoL. Elige un boost de rango, de victorias, de posicionamiento, de Arena o de maestría: cada servicio muestra su precio de partida y en el siguiente paso ajustas tu rango, tus opciones y tus extras.",
  },
  'teamfight-tactics': {
    h1: "TFT Boost | Servicios de boosting de Teamfight Tactics",
    lead:
      "Juega con más cabeza y llega al siguiente nivel con nuestro servicio de TFT boost. Elige un boost de rango, de victorias, de posicionamiento o de Double Up: cada servicio muestra su precio de partida y en el siguiente paso ajustas tu rango, tus opciones y tus extras.",
  },
}

export const SERVICE_COPY_ES: Record<string, PageCopy> = {
  'league-of-legends:rank-boost': {
    h1: "LoL Rank Boost | Rank Boost League of Legends",
    title: "LoL Rank Boost: sube de rango con seguridad | LegendsBoost",
    description:
      "LoL Rank Boost desde {price}. De tu rango actual al rango objetivo, jugado por un booster Challenger. Solo o Dúo, pago seguro y seguimiento en directo.",
    lead:
      "Un LoL Rank Boost (también llamado elo boost) lleva tu cuenta de su rango actual de League of Legends al rango objetivo. Un booster Challenger juega tus partidas y sigues el progreso en directo.",
  },
  'league-of-legends:placement-boost': {
    h1: "LoL Placement Boost | Placement Boost League of Legends",
    title: "LoL Placement Boost: posicionamiento | LegendsBoost",
    description:
      "LoL Placement Boost desde {price}. Tus partidas de posicionamiento al inicio de temporada, jugadas por un booster Challenger. Seguimiento en directo.",
    lead:
      "Tus partidas de posicionamiento deciden dónde empieza tu temporada clasificatoria. Con un LoL Placement Boost, un booster Challenger juega tus partidas restantes, hasta 5 por pedido, para darte el mejor rango inicial posible.",
  },
  'league-of-legends:level-boost': {
    h1: "LoL Level Boost | Boost de nivel League of Legends",
    title: "LoL Level Boost: sube de nivel rápido | LegendsBoost",
    description:
      "LoL Level Boost desde {price}. Tu cuenta sube del nivel actual al nivel que quieras (el nivel 30 desbloquea las clasificatorias). Pago seguro.",
    lead:
      "Un LoL Level Boost lleva tu cuenta de League of Legends de su nivel actual al nivel que quieras. Llegar al nivel 30 desbloquea las clasificatorias, y sigues el pedido en directo.",
  },
  'league-of-legends:normal-matches': {
    h1: "LoL Normal Games Boost | Boost de partidas normales LoL",
    title: "LoL Normal Games Boost: partidas normales | LegendsBoost",
    description:
      "LoL Normal Games Boost desde {price}. Partidas o victorias normales en League of Legends, con tus modos favoritos opcionales. Seguimiento en directo.",
    lead:
      "Un LoL Normal Games Boost te da partidas o victorias normales (sin clasificar) en League of Legends, con tus modos de juego favoritos como opción.",
  },
  'league-of-legends:win-boost': {
    h1: "LoL Net Win Boost | Boost de victorias netas League of Legends",
    title: "LoL Net Win Boost: victorias netas | LegendsBoost",
    description:
      "LoL Net Win Boost desde {price}. Un número fijo de victorias netas en clasificatoria, jugadas por un booster Challenger. Pago seguro y seguimiento en directo.",
    lead:
      "Un LoL Net Win Boost te da un número fijo de victorias netas en clasificatoria en League of Legends: un booster Challenger juega en tu cuenta hasta cumplir el objetivo.",
  },
  'league-of-legends:arena-boost': {
    h1: "LoL Arena Boost | Boost de Arena League of Legends",
    title: "LoL Arena Boost: victorias en 1.er puesto | LegendsBoost",
    description:
      "LoL Arena Boost desde {price}. Victorias en Arena (1.er puesto) en tu cuenta o junto a un pro. Pago seguro y seguimiento en directo.",
    lead:
      "Un LoL Arena Boost te da victorias en Arena (1.er puesto) en League of Legends, en tu cuenta o junto a un pro.",
  },
  'league-of-legends:champion-mastery': {
    h1: "LoL Champion Mastery Boost | Boost de Maestría de Campeón LoL",
    title: "LoL Champion Mastery Boost: maestría | LegendsBoost",
    description:
      "LoL Champion Mastery Boost desde {price}. Sube la maestría de un campeón concreto de League of Legends con un booster Challenger. Seguimiento en directo.",
    lead:
      "Un LoL Champion Mastery Boost sube la maestría de un campeón concreto de League of Legends hasta el nivel que elijas.",
  },
  'league-of-legends:coaching': {
    h1: "LoL Coaching | Coaching de League of Legends en directo",
    title: "LoL Coaching: coach Challenger en directo | LegendsBoost",
    description:
      "LoL Coaching desde {price}. Coaching individual en directo con un coach Challenger: revisa tus partidas y te da un plan claro para subir.",
    lead:
      "Coaching individual en directo con un coach Challenger: te ve jugar, revisa tus partidas y te da un plan claro para subir en League of Legends.",
  },
  'valorant:rank-boost': {
    h1: "Valorant Rank Boost | Rank Boost VALORANT",
    title: "Valorant Rank Boost: sube de rango | LegendsBoost",
    description:
      "Valorant Rank Boost desde {price}. De tu rango competitivo actual al rango objetivo, jugado por un booster de rango alto. Solo o Dúo, seguimiento en directo.",
    lead:
      "Un Valorant Rank Boost lleva tu cuenta de su rango actual al que elijas, de Iron a Radiant. Un jugador de rango alto juega las partidas para que te ahorres el grind, y sigues el progreso en directo.",
  },
  'valorant:win-boost': {
    h1: "Valorant Win Boost | Win Boost VALORANT",
    title: "Valorant Win Boost: victorias en competitivo | LegendsBoost",
    description:
      "Valorant Win Boost desde {price}. Un número fijo de victorias en competitivo, jugadas por un booster de rango alto. Pago seguro y seguimiento en directo.",
    lead:
      "Con un Valorant Win Boost pides las victorias competitivas que necesitas y un booster de rango alto juega en tu cuenta hasta lograrlas todas. Solo cuentan las victorias, así que una derrota nunca reduce lo que recibes.",
  },
  'valorant:placement-boost': {
    h1: "Valorant Placement Boost | Placement Boost VALORANT",
    title: "Valorant Placement Boost: posicionamiento | LegendsBoost",
    description:
      "Valorant Placement Boost desde {price}. Tus partidas de posicionamiento en competitivo, jugadas por un booster de rango alto, hasta 5 por pedido.",
    lead:
      "Tus partidas de posicionamiento fijan tu rango inicial. Con un Valorant Placement Boost, un booster de rango alto juega en tu cuenta tus partidas de posicionamiento de competitivo restantes, hasta 5 por pedido.",
  },
  'valorant:unrated-matches': {
    h1: "Valorant Unrated Boost | Partidas no competitivas VALORANT",
    title: "Valorant Unrated Boost: no competitivas | LegendsBoost",
    description:
      "Valorant Unrated Boost desde {price}. Partidas no competitivas en VALORANT jugadas por un booster de rango alto. Pago seguro y seguimiento en directo.",
    lead:
      "Un Valorant Unrated Boost te da partidas no competitivas en VALORANT, jugadas por un booster de rango alto, de 1 a 50 por pedido, con seguimiento en directo.",
  },
  'valorant:coaching': {
    h1: "Valorant Coaching | Coaching de VALORANT en directo",
    title: "Valorant Coaching: coach de rango alto | LegendsBoost",
    description:
      "Valorant Coaching desde {price}. Coaching individual en directo con un coach de rango alto: revisa tus partidas y te da un plan claro para subir.",
    lead:
      "Coaching individual en directo con un coach de rango alto: te ve jugar, revisa tus partidas y te da un plan claro para subir en VALORANT.",
  },
  'teamfight-tactics:rank-boost': {
    h1: "TFT Rank Boost | Rank Boost Teamfight Tactics",
    title: "TFT Rank Boost: sube de rango | LegendsBoost",
    description:
      "TFT Rank Boost desde {price}. De tu rango actual de TFT al rango objetivo, jugado por un booster Challenger. Pago seguro y seguimiento en directo.",
    lead:
      "Un TFT Rank Boost lleva tu cuenta de su rango actual de TFT al rango objetivo. Un jugador Challenger juega tus partidas clasificatorias con composiciones sólidas y buena economía, y sigues el progreso en directo.",
  },
  'teamfight-tactics:win-boost': {
    h1: "TFT Win Boost | Win Boost Teamfight Tactics",
    title: "TFT Win Boost: victorias en TFT | LegendsBoost",
    description:
      "TFT Win Boost desde {price}. Un número fijo de victorias en Teamfight Tactics, jugadas por un booster Challenger. Seguimiento en directo.",
    lead:
      "Con un TFT Win Boost pides un número fijo de victorias en Teamfight Tactics y un booster Challenger juega en tu cuenta hasta lograrlas. Solo cuentan las victorias.",
  },
  'teamfight-tactics:placement-boost': {
    h1: "TFT Placement Boost | Placement Boost Teamfight Tactics",
    title: "TFT Placement Boost: posicionamiento | LegendsBoost",
    description:
      "TFT Placement Boost desde {price}. Tus partidas de posicionamiento jugadas por un booster Challenger, hasta 5 por pedido. Seguimiento en directo.",
    lead:
      "Con un TFT Placement Boost, un booster Challenger juega en tu cuenta tus partidas de posicionamiento de Teamfight Tactics restantes, hasta 5 por pedido, para que tu temporada empiece con el mejor rango posible.",
  },
  'teamfight-tactics:double-up-boost': {
    h1: "TFT Double Up Boost | Double Up Boost Teamfight Tactics",
    title: "TFT Double Up Boost: sube en Double Up | LegendsBoost",
    description:
      "TFT Double Up Boost desde {price}. Sube en la escalera Double Up de tu rango actual al objetivo con un booster Challenger. Seguimiento en directo.",
    lead:
      "Un TFT Double Up Boost sube tu cuenta en la escalera Double Up de TFT de tu rango actual al rango objetivo. Un booster Challenger juega partidas de Double Up hasta alcanzar tu objetivo.",
  },
  'teamfight-tactics:coaching': {
    h1: "TFT Coaching | Coaching de Teamfight Tactics en directo",
    title: "TFT Coaching: coach Challenger en directo | LegendsBoost",
    description:
      "TFT Coaching desde {price}. Coaching individual en directo con un coach Challenger: revisa tus partidas y te da un plan claro para subir.",
    lead:
      "Coaching individual en directo con un coach Challenger: te ve jugar, revisa tus partidas y te da un plan claro para subir en Teamfight Tactics.",
  },
}

/** Shared texts: "Challenger" on League of Legends and TFT, "de rango alto" on VALORANT and /games. */
export function sharedCopyEs(gameSlug: string | null): SharedCopy {
  const word = gameSlug === null || gameSlug === 'valorant' ? 'de rango alto' : 'Challenger'
  return {
    about1: `En LegendsBoost, nuestro objetivo va más allá de un rango más alto: queremos ayudarte a jugar a tu mejor nivel. Cada pedido lo lleva un booster o coach ${word}, para que tu subida sea fluida, bien planificada y valga la pena.`,
    guideStep3: `Un booster o coach ${word} toma tu pedido, normalmente en menos de una hora.`,
    soloText: `Un booster ${word} juega en tu cuenta mientras no estás. Tus datos de acceso están cifrados y solo tu booster puede verlos durante una sesión. Pausa cuando quieras jugar.`,
    coachText: `Un coach ${word} trabaja contigo en directo por voz y pantalla compartida, de 1 a 10 horas. Nunca compartes tus datos de acceso.`,
  }
}
