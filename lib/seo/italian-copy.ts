import type { PageCopy, SharedCopy } from './english-copy'

/**
 * Italian page texts from the client's on-page SEO PDFs 95-117 (2026-12-25):
 * H1, meta title, meta description and the intro right under the H1 ("lead").
 * Same rules as lib/seo/english-copy.ts, which picks the language. The home
 * page (PDF 95) is in lib/content/home/it.json and messages/it.json, the All
 * Games page (PDF 99) in messages/it.json, and the titles and descriptions of
 * the game pages in lib/seo/page-overrides.ts.
 */

export const GAME_COPY_IT: Record<string, PageCopy> = {
  valorant: {
    h1: "Valorant Boost | Servizi di boosting per VALORANT",
    lead:
      "Affina il tuo vantaggio in tutta la classifica competitiva con il nostro servizio di Valorant boost. Scegli un rank boost, un win boost o le partite non competitive: ogni servizio mostra il prezzo di partenza e nel passaggio successivo imposti rango, opzioni ed extra.",
  },
  'league-of-legends': {
    h1: "LoL Boost | Servizi di boosting per League of Legends",
    lead:
      "Il LoL Boost è un servizio in cui un giocatore Challenger esperto porta il tuo account verso un obiettivo: un rango più alto, un numero di vittorie, buoni piazzamenti o una maestria più alta. Scegli un servizio, vedi subito il prezzo e segui il tuo ordine in tempo reale, anche per il boost League of Legends che cerchi.",
  },
  'teamfight-tactics': {
    h1: "TFT Boost | Servizi di boosting per Teamfight Tactics",
    lead:
      "Gioca in modo più intelligente e raggiungi il prossimo livello con il nostro servizio di TFT boost. Scegli un rank boost, un win boost, i piazzamenti o il Double Up: ogni servizio mostra il prezzo di partenza e nel passaggio successivo imposti rango, opzioni ed extra.",
  },
}

export const SERVICE_COPY_IT: Record<string, PageCopy> = {
  'league-of-legends:rank-boost': {
    h1: "LoL Rank Boost | Rank Boost League of Legends",
    title: "LoL Rank Boost: sali di rango in sicurezza | LegendsBoost",
    description:
      "LoL Rank Boost da {price}. Dal tuo rango attuale a quello obiettivo, giocato da un booster Challenger. Solo o Duo, pagamento sicuro e tracking in tempo reale.",
    lead:
      "Un LoL Rank Boost (chiamato anche elo boost) porta il tuo account dal rango attuale di League of Legends a quello che scegli. Un booster Challenger gioca le tue partite e segui i progressi in tempo reale.",
  },
  'league-of-legends:placement-boost': {
    h1: "LoL Placement Boost | Boost piazzamenti League of Legends",
    title: "LoL Placement Boost: partite di piazzamento | LegendsBoost",
    description:
      "LoL Placement Boost da {price}. Le tue partite di piazzamento a inizio stagione giocate da un booster Challenger. Ordine seguito in tempo reale.",
    lead:
      "Con un LoL Placement Boost, un booster Challenger gioca le partite di piazzamento che ti restano, fino a 5 per ordine, per darti il miglior rango di partenza possibile.",
  },
  'league-of-legends:level-boost': {
    h1: "LoL Level Boost | Boost livello League of Legends",
    title: "LoL Level Boost: sali di livello veloce | LegendsBoost",
    description:
      "LoL Level Boost da {price}. Il tuo account portato dal livello attuale a quello che desideri (il livello 30 sblocca le classificate). Pagamento sicuro.",
    lead:
      "Un LoL Level Boost porta il tuo account League of Legends dal livello attuale a quello che desideri. Il livello 30 sblocca le classificate e segui l'ordine in tempo reale.",
  },
  'league-of-legends:normal-matches': {
    h1: "LoL Normal Games Boost | Boost partite normali LoL",
    title: "LoL Normal Games Boost: partite normali | LegendsBoost",
    description:
      "LoL Normal Games Boost da {price}. Partite o vittorie normali su League of Legends, con modalità preferite facoltative. Ordine seguito in tempo reale.",
    lead:
      "Un LoL Normal Games Boost ti dà partite o vittorie normali (non classificate) su League of Legends, con preferenze facoltative sulla modalità di gioco.",
  },
  'league-of-legends:win-boost': {
    h1: "LoL Net Win Boost | Boost vittorie nette League of Legends",
    title: "LoL Net Win Boost: vittorie nette | LegendsBoost",
    description:
      "LoL Net Win Boost da {price}. Un numero stabilito di vittorie nette in classificata, giocate da un booster Challenger. Pagamento sicuro.",
    lead:
      "Un LoL Net Win Boost ti dà un numero stabilito di vittorie nette in classificata su League of Legends: un booster Challenger gioca sul tuo account finché l'obiettivo non è raggiunto.",
  },
  'league-of-legends:arena-boost': {
    h1: "LoL Arena Boost | Boost Arena League of Legends",
    title: "LoL Arena Boost: vittorie in primo posto | LegendsBoost",
    description:
      "LoL Arena Boost da {price}. Vittorie in modalità Arena (primi posti) sul tuo account o insieme a un pro. Pagamento sicuro e tracking in tempo reale.",
    lead:
      "Un LoL Arena Boost ti porta vittorie in modalità Arena (primi posti) su League of Legends, sul tuo account o insieme a un pro.",
  },
  'league-of-legends:champion-mastery': {
    h1: "LoL Champion Mastery Boost | Boost maestria campione LoL",
    title: "LoL Champion Mastery Boost: maestria | LegendsBoost",
    description:
      "LoL Champion Mastery Boost da {price}. Fai salire la maestria di un campione specifico di League of Legends con un booster Challenger. Pagamento sicuro.",
    lead:
      "Un LoL Champion Mastery Boost fa salire la maestria di un campione specifico di League of Legends fino al livello che scegli.",
  },
  'league-of-legends:coaching': {
    h1: "LoL Coaching | Coach League of Legends dal vivo",
    title: "LoL Coaching: coach Challenger dal vivo | LegendsBoost",
    description:
      "LoL Coaching da {price}. Coaching individuale dal vivo con un coach Challenger: analizza le tue partite e ti dà un piano chiaro per salire.",
    lead:
      "Coaching individuale dal vivo con un coach Challenger: ti guarda giocare, analizza le tue partite e ti dà un piano chiaro per salire. Il tuo LoL coach lavora con te in voce con condivisione schermo.",
  },
  'valorant:rank-boost': {
    h1: "Valorant Rank Boost | Rank Boost VALORANT",
    title: "Valorant Rank Boost: sali di rango | LegendsBoost",
    description:
      "Valorant Rank Boost da {price}. Dal tuo rango competitivo attuale a quello obiettivo, giocato da un booster di alto rango. Solo o Duo, tracking in tempo reale.",
    lead:
      "Un Valorant Rank Boost porta il tuo account dal rango competitivo attuale a quello che scegli, seguendo il sistema competitivo di VALORANT. Un giocatore di alto rango gioca le partite così eviti il grind.",
  },
  'valorant:win-boost': {
    h1: "Valorant Win Boost | Win Boost VALORANT",
    title: "Valorant Win Boost: vittorie competitive | LegendsBoost",
    description:
      "Valorant Win Boost da {price}. Un numero stabilito di vittorie competitive, giocate da un booster di alto rango. Pagamento sicuro, ordine in tempo reale.",
    lead:
      "Con un Valorant Win Boost ordini le vittorie in competitiva che ti servono e un booster di alto rango gioca sul tuo account finché non le ottiene tutte. Contano solo le vittorie, quindi una sconfitta non riduce mai ciò che ricevi.",
  },
  'valorant:placement-boost': {
    h1: "Valorant Placement Boost | Boost piazzamenti VALORANT",
    title: "Valorant Placement Boost: piazzamenti | LegendsBoost",
    description:
      "Valorant Placement Boost da {price}. Le tue partite di piazzamento competitive giocate da un booster di alto rango, fino a 5 per ordine.",
    lead:
      "Le partite di piazzamento fissano il tuo grado di partenza. Con un Valorant Placement Boost, un booster di alto rango gioca sul tuo account le partite di piazzamento competitive che ti restano, fino a 5 per ordine.",
  },
  'valorant:unrated-matches': {
    h1: "Valorant Unrated Boost | Partite non competitive VALORANT",
    title: "Valorant Unrated Boost: partite non competitive | LegendsBoost",
    description:
      "Valorant Unrated Boost da {price}. Partite non competitive su VALORANT giocate da un booster di alto rango. Pagamento sicuro, ordine in tempo reale.",
    lead:
      "Un Valorant Unrated Boost ti dà partite non competitive di VALORANT giocate da un booster di alto rango, da 1 a 50 per ordine. Ogni partita conta, vinta o persa.",
  },
  'valorant:coaching': {
    h1: "Valorant Coaching | Coaching VALORANT dal vivo",
    title: "Valorant Coaching: coach di alto rango | LegendsBoost",
    description:
      "Valorant Coaching da {price}. Coaching individuale dal vivo con un coach di alto rango: analizza le tue partite e ti dà un piano chiaro per salire.",
    lead:
      "Coaching individuale dal vivo con un coach di alto rango: ti guarda giocare, analizza le tue partite e ti dà un piano chiaro per salire su VALORANT.",
  },
  'teamfight-tactics:rank-boost': {
    h1: "TFT Rank Boost | Rank Boost Teamfight Tactics",
    title: "TFT Rank Boost: sali di rango | LegendsBoost",
    description:
      "TFT Rank Boost da {price}. Dal tuo grado attuale di TFT a quello obiettivo, giocato da un booster Challenger. Pagamento sicuro, tracking in tempo reale.",
    lead:
      "Un TFT Rank Boost porta il tuo account dal grado attuale di TFT a quello che scegli. Un giocatore Challenger gioca le tue partite classificate con composizioni solide e una buona economia.",
  },
  'teamfight-tactics:win-boost': {
    h1: "TFT Win Boost | Win Boost Teamfight Tactics",
    title: "TFT Win Boost: vittorie su TFT | LegendsBoost",
    description:
      "TFT Win Boost da {price}. Un numero stabilito di vittorie su Teamfight Tactics, giocate da un booster Challenger. Ordine in tempo reale.",
    lead:
      "Con un TFT Win Boost ordini le vittorie di Teamfight Tactics che ti servono e un booster Challenger gioca sul tuo account finché non le ottiene. Contano solo le vittorie.",
  },
  'teamfight-tactics:placement-boost': {
    h1: "TFT Placement Boost | Boost piazzamenti Teamfight Tactics",
    title: "TFT Placement Boost: piazzamenti | LegendsBoost",
    description:
      "TFT Placement Boost da {price}. Le tue partite di piazzamento giocate da un booster Challenger, fino a 5 per ordine. Ordine in tempo reale.",
    lead:
      "Con un TFT Placement Boost, un booster Challenger gioca le tue partite di piazzamento di Teamfight Tactics rimanenti, fino a 5 per ordine, così la stagione parte dal miglior rango possibile.",
  },
  'teamfight-tactics:double-up-boost': {
    h1: "TFT Double Up Boost | Boost Double Up Teamfight Tactics",
    title: "TFT Double Up Boost: sali in Double Up | LegendsBoost",
    description:
      "TFT Double Up Boost da {price}. Sali nella scala Double Up dal rango attuale a quello obiettivo con un booster Challenger. Ordine in tempo reale.",
    lead:
      "Un TFT Double Up Boost porta il tuo account dal rango Double Up attuale a quello che scegli. Un booster Challenger gioca partite Double Up finché non raggiungi il tuo obiettivo.",
  },
  'teamfight-tactics:coaching': {
    h1: "TFT Coaching | Coaching Teamfight Tactics dal vivo",
    title: "TFT Coaching: coach Challenger dal vivo | LegendsBoost",
    description:
      "TFT Coaching da {price}. Coaching individuale dal vivo con un coach Challenger: analizza le tue partite e ti dà un piano chiaro per salire.",
    lead:
      "Coaching individuale dal vivo con un coach Challenger: ti guarda giocare, analizza le tue partite e ti dà un piano chiaro per salire su Teamfight Tactics.",
  },
}

/** Shared texts: "Challenger" on League of Legends and TFT, "di alto rango" on VALORANT and /games. */
export function sharedCopyIt(gameSlug: string | null): SharedCopy {
  const word = gameSlug === null || gameSlug === 'valorant' ? 'di alto rango' : 'Challenger'
  return {
    about1: `In LegendsBoost il nostro obiettivo va oltre un grado più alto: vogliamo aiutarti a giocare al tuo meglio. Ogni ordine è seguito da un booster o coach ${word}, perché la tua scalata sia fluida, ben pianificata e ne valga la pena.`,
    guideStep3: `Un booster o coach ${word} prende il tuo ordine, di solito entro un’ora.`,
    soloText: `Un booster ${word} gioca sul tuo account mentre non ci sei. Le tue credenziali sono cifrate e solo il tuo booster può vederle durante una sessione. Metti in pausa quando vuoi giocare.`,
    coachText: `Un coach ${word} lavora con te dal vivo in voce con condivisione schermo, da 1 a 10 ore. Non condividi mai le tue credenziali.`,
  }
}
