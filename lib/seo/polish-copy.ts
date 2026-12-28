import type { PageCopy } from './english-copy'

/**
 * Polish page texts from the client's PDFs (2026-12-26), word for word: H1, meta tags,
 * intro, main text, "included" list, steps and FAQ of every game and service page.
 * See english-copy.ts for how the fields are used.
 */

export const GAME_COPY_PL: Record<string, PageCopy> = {
  valorant: {
    h1: "Valorant Boost | Boosting VALORANT",
    title: "Valorant Boost: ranga, wygrane i gry nierankingowe | LegendsBoost",
    description: "Valorant Boost z boosterami z wysoką rangą: boost rangi, wygrane, mecze kwalifikacyjne, gry nierankingowe i coaching. Solo lub duo, pauza w dowolnym momencie.",
    lead: "Podnieś swoją grę na drabince rankingowej dzięki usłudze Valorant Boost. Każda usługa pokazuje cenę wyjściową, a rangę, opcje i dodatki ustawiasz na następnej stronie.",
    heading: "Boosting VALORANT z boosterem z wysoką rangą",
    intro: {
      mode: "replace",
      paragraphs: [
        "Booster z wysoką rangą pomaga Twojemu kontu osiągnąć cel, na przykład wyższą rangę lub więcej wygranych. Możesz śledzić zamówienie i wstrzymać je w każdej chwili. Płatność przez Stripe w USD, EUR, GBP lub AED."
      ]
    },
    faq: [
      {
        question: "Czy boosting jest bezpieczny?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry, a VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Jak szybko ruszy zamówienie?",
        answer: "Większość zamówień rusza w ciągu godziny po płatności."
      },
      {
        question: "Czy muszę podawać dane konta?",
        answer: "W trybie solo tak, dodajesz login na stronie zamówienia. W trybie duo i coachingu nie podajesz loginu."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak, wstrzymaj zamówienie na stronie zamówienia i wznów je później."
      },
      {
        question: "Co jeśli coś pójdzie nie tak?",
        answer: "Napisz na czacie zamówienia lub otwórz zgłoszenie. Zwroty przysługują za niezrealizowaną część zatwierdzonych anulowań."
      }
    ]
  },
  "league-of-legends": {
    h1: "LoL Boost | Boosting League of Legends",
    title: "LoL Boost: ranga, wygrane i mecze kwalifikacyjne | LegendsBoost",
    description: "LoL Boost z boosterami Challenger: boost rangi, wygrane netto, mecze kwalifikacyjne, Arena, biegłość i coaching. Solo lub duo, pauza w dowolnym momencie.",
    lead: "Wsparcie w grze rankingowej na każdym etapie awansu dzięki usłudze LoL Boost. Każda usługa pokazuje cenę wyjściową, a rangę, opcje i dodatki ustawiasz na następnej stronie.",
    heading: "Boosting League of Legends z graczem Challenger",
    intro: {
      mode: "replace",
      paragraphs: [
        "Gracz Challenger pomaga Twojemu kontu osiągnąć cel, na przykład wyższą rangę lub więcej wygranych. Możesz śledzić zamówienie i wstrzymać je w każdej chwili. Płatność przez Stripe w USD, EUR, GBP lub AED."
      ]
    },
    faq: [
      {
        question: "Czy boosting jest bezpieczny?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry, a VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Jak szybko ruszy zamówienie?",
        answer: "Większość zamówień rusza w ciągu godziny po płatności."
      },
      {
        question: "Czy muszę podawać dane konta?",
        answer: "W trybie solo tak, dodajesz login na stronie zamówienia. W trybie duo i coachingu nie podajesz loginu."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak, wstrzymaj zamówienie na stronie zamówienia i wznów je później."
      },
      {
        question: "Co jeśli coś pójdzie nie tak?",
        answer: "Napisz na czacie zamówienia lub otwórz zgłoszenie. Zwroty przysługują za niezrealizowaną część zatwierdzonych anulowań."
      }
    ]
  },
  "teamfight-tactics": {
    h1: "TFT Boost | Boosting Teamfight Tactics",
    title: "TFT Boost: ranga, wygrane i Double Up | LegendsBoost",
    description: "TFT Boost z boosterami Challenger: boost rangi, wygrane, mecze kwalifikacyjne, Double Up i coaching. Bezpieczna płatność, pauza w dowolnym momencie.",
    lead: "Graj mądrzej i awansuj wyżej dzięki usłudze TFT Boost. Każda usługa pokazuje cenę wyjściową, a rangę, opcje i dodatki ustawiasz na następnej stronie.",
    heading: "Boosting Teamfight Tactics z graczem Challenger",
    intro: {
      mode: "replace",
      paragraphs: [
        "Gracz Challenger pomaga Twojemu kontu osiągnąć cel, na przykład wyższą rangę lub więcej wygranych. Możesz śledzić zamówienie i wstrzymać je w każdej chwili. Płatność przez Stripe w USD, EUR, GBP lub AED."
      ]
    },
    faq: [
      {
        question: "Czy boosting jest bezpieczny?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry, a VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Jak szybko ruszy zamówienie?",
        answer: "Większość zamówień rusza w ciągu godziny po płatności."
      },
      {
        question: "Czy muszę podawać dane konta?",
        answer: "W trybie solo tak, dodajesz login na stronie zamówienia. W trybie duo i coachingu nie podajesz loginu."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak, wstrzymaj zamówienie na stronie zamówienia i wznów je później."
      },
      {
        question: "Co jeśli coś pójdzie nie tak?",
        answer: "Napisz na czacie zamówienia lub otwórz zgłoszenie. Zwroty przysługują za niezrealizowaną część zatwierdzonych anulowań."
      }
    ]
  }
}

export const SERVICE_COPY_PL: Record<string, PageCopy> = {
  "league-of-legends:rank-boost": {
    h1: "LoL Rank Boost | Elo Boost League of Legends",
    title: "LoL Rank Boost: bezpieczny elo boost | LegendsBoost",
    description: "LoL Rank Boost od {price}. Od obecnej do docelowej rangi z boosterem Challenger. Solo lub duo, bezpieczna płatność i śledzenie zamówienia na żywo.",
    lead: "LoL Rank Boost podnosi Twoje konto z obecnej rangi do docelowej, dywizja po dywizji. Booster Challenger gra Twoje mecze, a Ty wybierasz solo albo duo. Kalkulator pokazuje cenę przed płatnością.",
    heading: "LoL Rank Boost: osiągnij wymarzoną rangę",
    intro: {
      mode: "replace",
      paragraphs: [
        "LoL Rank Boost podnosi Twoje konto z obecnej rangi do docelowej, dywizja po dywizji. Booster Challenger gra Twoje mecze, a Ty wybierasz solo albo duo. Kalkulator pokazuje cenę przed płatnością.",
        "Wybierasz obecną i docelową rangę, serwer i dodatki, a potem płacisz. Booster gra, aż osiągniesz cel."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa LoL Rank Boost?",
        answer: "Wybierasz obecną i docelową rangę, serwer i dodatki, a potem płacisz. Booster gra, aż osiągniesz cel."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby dywizji i zdobywanych punktów LP. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "league-of-legends:placement-boost": {
    h1: "LoL Placement Boost | Mecze kwalifikacyjne League of Legends",
    title: "LoL Placement Boost: mecze kwalifikacyjne | LegendsBoost",
    description: "LoL Placement Boost od {price}. Mecze kwalifikacyjne na początku sezonu rozgrywa booster Challenger. Śledzenie zamówienia na żywo.",
    lead: "Mecze kwalifikacyjne decydują, od jakiej rangi zaczniesz sezon rankingowy. W LoL Placement Boost booster Challenger rozgrywa Twoje pozostałe mecze, żebyś zaczął od jak najwyższej rangi.",
    heading: "LoL Placement Boost: mocny start sezonu",
    intro: {
      mode: "replace",
      paragraphs: [
        "Mecze kwalifikacyjne decydują, od jakiej rangi zaczniesz sezon rankingowy. W LoL Placement Boost booster Challenger rozgrywa Twoje pozostałe mecze, żebyś zaczął od jak najwyższej rangi.",
        "Wpisujesz tylko mecze kwalifikacyjne, które Ci zostały, a booster rozgrywa je na Twoim koncie."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa LoL Placement Boost?",
        answer: "Wpisujesz tylko mecze kwalifikacyjne, które Ci zostały, a booster rozgrywa je na Twoim koncie."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby pozostałych meczów. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "league-of-legends:level-boost": {
    h1: "LoL Level Boost | Boost poziomu konta League of Legends",
    title: "LoL Level Boost: szybki boost poziomu | LegendsBoost",
    description: "LoL Level Boost od {price}. Podnieś poziom konta do wybranego poziomu, a poziom 30 odblokuje grę rankingową. Bezpieczna płatność.",
    lead: "LoL Level Boost podnosi poziom Twojego konta w League of Legends do wybranego poziomu. Poziom 30 odblokowuje grę rankingową, a postępy śledzisz na stronie zamówienia.",
    heading: "LoL Level Boost: szybszy awans konta",
    intro: {
      mode: "replace",
      paragraphs: [
        "LoL Level Boost podnosi poziom Twojego konta w League of Legends do wybranego poziomu. Poziom 30 odblokowuje grę rankingową, a postępy śledzisz na stronie zamówienia.",
        "Wybierasz obecny i docelowy poziom, a booster gra na Twoim koncie, aż go osiągnie."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa LoL Level Boost?",
        answer: "Wybierasz obecny i docelowy poziom, a booster gra na Twoim koncie, aż go osiągnie."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby poziomów do zdobycia. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "league-of-legends:normal-matches": {
    h1: "LoL Normal Games Boost | Wygrane w grach normalnych",
    title: "LoL Normal Games Boost: gry normalne | LegendsBoost",
    description: "LoL Normal Games Boost od {price}. Wygrane w grach normalnych (nierankingowych) w League of Legends, z opcjonalnymi trybami. Bezpieczna płatność.",
    lead: "LoL Normal Games Boost daje Ci wygrane w grach normalnych (nierankingowych) w League of Legends, z opcjonalnymi preferencjami trybu gry. Zamówienie rozgrywa booster Challenger.",
    heading: "LoL Normal Games Boost: gry normalne bez wysiłku",
    intro: {
      mode: "replace",
      paragraphs: [
        "LoL Normal Games Boost daje Ci wygrane w grach normalnych (nierankingowych) w League of Legends, z opcjonalnymi preferencjami trybu gry. Zamówienie rozgrywa booster Challenger.",
        "Wybierasz liczbę gier lub wygranych i opcjonalne tryby, a booster gra na Twoim koncie."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa LoL Normal Games Boost?",
        answer: "Wybierasz liczbę gier lub wygranych i opcjonalne tryby, a booster gra na Twoim koncie."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby gier i wybranych trybów. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      },
      {
        question: "Czy mogę grać w duo z boosterem?",
        answer: "Tak. Wybierz opcję Duo i graj razem z naszym boosterem Challenger."
      }
    ]
  },
  "league-of-legends:win-boost": {
    h1: "LoL Net Win Boost | Rankingowe wygrane netto",
    title: "LoL Net Win Boost: wygrane netto | LegendsBoost",
    description: "LoL Net Win Boost od {price}. Ustalona liczba rankingowych wygranych netto (wygrane minus porażki), z boosterem Challenger. Bezpieczna płatność.",
    lead: "W LoL Net Win Boost zamawiasz ustaloną liczbę rankingowych wygranych netto, czyli wygrane pomniejszone o porażki. Booster Challenger gra na Twoim koncie, aż cel zostanie osiągnięty.",
    heading: "LoL Net Win Boost: wygrane netto w rankingu",
    intro: {
      mode: "replace",
      paragraphs: [
        "W LoL Net Win Boost zamawiasz ustaloną liczbę rankingowych wygranych netto, czyli wygrane pomniejszone o porażki. Booster Challenger gra na Twoim koncie, aż cel zostanie osiągnięty.",
        "Wybierasz liczbę wygranych netto. Porażki są odejmowane od wygranych, więc cel pozostaje jasny."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa LoL Net Win Boost?",
        answer: "Wybierasz liczbę wygranych netto. Porażki są odejmowane od wygranych, więc cel pozostaje jasny."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od Twojego MMR i serwera. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "league-of-legends:arena-boost": {
    h1: "LoL Arena Boost | Wygrane w Arenie (1. miejsce)",
    title: "LoL Arena Boost: 1. miejsca w Arenie | LegendsBoost",
    description: "LoL Arena Boost od {price}. Wygrane w Arenie (1. miejsce) na Twoim koncie lub w duo z profesjonalistą. Bezpieczna płatność.",
    lead: "LoL Arena Boost daje Ci wygrane w trybie Arena (1. miejsce) w League of Legends, na Twoim koncie albo w duo z profesjonalistą.",
    heading: "LoL Arena Boost: wygrywaj w Arenie",
    intro: {
      mode: "replace",
      paragraphs: [
        "LoL Arena Boost daje Ci wygrane w trybie Arena (1. miejsce) w League of Legends, na Twoim koncie albo w duo z profesjonalistą.",
        "Wybierasz liczbę wygranych w Arenie i tryb: solo lub duo z profesjonalistą."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa LoL Arena Boost?",
        answer: "Wybierasz liczbę wygranych w Arenie i tryb: solo lub duo z profesjonalistą."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby wygranych i trybu solo lub duo. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "league-of-legends:champion-mastery": {
    h1: "LoL Champion Mastery Boost | Biegłość bohatera",
    title: "LoL Champion Mastery Boost: biegłość bohatera | LegendsBoost",
    description: "LoL Champion Mastery Boost od {price}. Podnieś biegłość wybranego bohatera w League of Legends z boosterem Challenger. Bezpieczna płatność.",
    lead: "LoL Champion Mastery Boost podnosi biegłość wybranego bohatera w League of Legends do poziomu, który wybierzesz. Zamówienie rozgrywa booster Challenger.",
    heading: "LoL Champion Mastery Boost: biegłość bohatera",
    intro: {
      mode: "replace",
      paragraphs: [
        "LoL Champion Mastery Boost podnosi biegłość wybranego bohatera w League of Legends do poziomu, który wybierzesz. Zamówienie rozgrywa booster Challenger.",
        "Wybierasz bohatera i docelowy poziom biegłości, a booster gra nim na Twoim koncie."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa LoL Champion Mastery Boost?",
        answer: "Wybierasz bohatera i docelowy poziom biegłości, a booster gra nim na Twoim koncie."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od wybranego bohatera i poziomu biegłości. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "league-of-legends:coaching": {
    h1: "LoL Coaching | Trening League of Legends na żywo",
    title: "LoL Coaching: trener Challenger na żywo | LegendsBoost",
    description: "LoL Coaching od {price}. Sesje 1 na 1 na żywo z trenerem Challenger: głos i udostępnianie ekranu, od 1 do 10 godzin.",
    lead: "W LoL Coaching trener Challenger pracuje z Tobą na żywo przez głos i udostępnianie ekranu, od 1 do 10 godzin, bez potrzeby podawania loginu. Pomaga poprawić konkretne nawyki w grze.",
    heading: "LoL Coaching: trening na żywo",
    intro: {
      mode: "replace",
      paragraphs: [
        "W LoL Coaching trener Challenger pracuje z Tobą na żywo przez głos i udostępnianie ekranu, od 1 do 10 godzin, bez potrzeby podawania loginu. Pomaga poprawić konkretne nawyki w grze.",
        "Wybierasz liczbę godzin, a trener pracuje z Tobą na żywo nad Twoją grą."
      ]
    },
    included: [
      "Sesje na żywo 1 na 1 przez głos i udostępnianie ekranu, od 1 do 10 godzin",
      "Nie potrzebujemy Twojego loginu",
      "Prywatny czat na stronie zamówienia"
    ],
    steps: [
      "Wybierz liczbę godzin.",
      "Zapłać przez Stripe.",
      "Trener Challenger kontaktuje się z Tobą, zwykle w ciągu godziny.",
      "Ustalacie termin i pracujecie na żywo."
    ],
    faq: [
      {
        question: "Jak działa LoL Coaching?",
        answer: "Wybierasz liczbę godzin, a trener pracuje z Tobą na żywo nad Twoją grą."
      },
      {
        question: "Czy muszę podawać login?",
        answer: "Nie. Trener pracuje z Tobą na żywo przez głos i udostępnianie ekranu, bez dostępu do Twojego konta."
      },
      {
        question: "Ile trwa sesja?",
        answer: "Wybierasz od 1 do 10 godzin przy zamówieniu."
      },
      {
        question: "Dla kogo jest coaching?",
        answer: "Dla graczy, którzy chcą poprawić konkretne nawyki, zamiast grać za nich."
      }
    ]
  },
  "valorant:rank-boost": {
    h1: "Valorant Rank Boost | Boost rangi VALORANT",
    title: "Valorant Rank Boost: podnieś rangę | LegendsBoost",
    description: "Valorant Rank Boost od {price}. Od obecnej do docelowej rangi z boosterem z wysoką rangą. Solo lub duo, śledzenie zamówienia na żywo.",
    lead: "Valorant Rank Boost podnosi Twoje konto z obecnej rangi rankingowej w VALORANT do docelowej. Mecze gra booster z wysoką rangą, a Ty wybierasz solo albo duo.",
    heading: "Valorant Rank Boost: osiągnij wymarzoną rangę",
    intro: {
      mode: "replace",
      paragraphs: [
        "Valorant Rank Boost podnosi Twoje konto z obecnej rangi rankingowej w VALORANT do docelowej. Mecze gra booster z wysoką rangą, a Ty wybierasz solo albo duo.",
        "Wybierasz obecną i docelową rangę oraz dodatki, a potem płacisz. Booster gra, aż osiągniesz cel."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster z wysoką rangą przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa Valorant Rank Boost?",
        answer: "Wybierasz obecną i docelową rangę oraz dodatki, a potem płacisz. Booster gra, aż osiągniesz cel."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby poziomów rangi i zdobywanych punktów. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "valorant:win-boost": {
    h1: "Valorant Win Boost | Wygrane rankingowe VALORANT",
    title: "Valorant Win Boost: wygrane rankingowe | LegendsBoost",
    description: "Valorant Win Boost od {price}. Ustalona liczba wygranych rankingowych z boosterem z wysoką rangą. Liczą się tylko wygrane.",
    lead: "W Valorant Win Boost booster z wysoką rangą gra mecze rankingowe na Twoim koncie, aż osiągniesz wybraną liczbę wygranych. Liczą się tylko wygrane, więc porażki nie zmniejszają Twojego wyniku.",
    heading: "Valorant Win Boost: ustalona liczba wygranych",
    intro: {
      mode: "replace",
      paragraphs: [
        "W Valorant Win Boost booster z wysoką rangą gra mecze rankingowe na Twoim koncie, aż osiągniesz wybraną liczbę wygranych. Liczą się tylko wygrane, więc porażki nie zmniejszają Twojego wyniku.",
        "Wybierasz liczbę wygranych, a booster gra, aż je zdobędzie."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster z wysoką rangą przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa Valorant Win Boost?",
        answer: "Wybierasz liczbę wygranych, a booster gra, aż je zdobędzie."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby wygranych. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "valorant:placement-boost": {
    h1: "Valorant Placement Boost | Mecze kwalifikacyjne VALORANT",
    title: "Valorant Placement Boost: mecze kwalifikacyjne | LegendsBoost",
    description: "Valorant Placement Boost od {price}. Do 5 meczów kwalifikacyjnych w zamówieniu, rozgrywa je booster z wysoką rangą.",
    lead: "W Valorant Placement Boost booster z wysoką rangą rozgrywa Twoje pozostałe mecze kwalifikacyjne, do 5 w jednym zamówieniu, żebyś zaczął akt od wyższej rangi.",
    heading: "Valorant Placement Boost: mocny start aktu",
    intro: {
      mode: "replace",
      paragraphs: [
        "W Valorant Placement Boost booster z wysoką rangą rozgrywa Twoje pozostałe mecze kwalifikacyjne, do 5 w jednym zamówieniu, żebyś zaczął akt od wyższej rangi.",
        "Wpisujesz tylko mecze, które Ci zostały, a booster rozgrywa je na Twoim koncie."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster z wysoką rangą przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa Valorant Placement Boost?",
        answer: "Wpisujesz tylko mecze, które Ci zostały, a booster rozgrywa je na Twoim koncie."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby pozostałych meczów. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "valorant:unrated-matches": {
    h1: "Valorant Unrated Boost | Gry nierankingowe VALORANT",
    title: "Valorant Unrated Boost: gry nierankingowe | LegendsBoost",
    description: "Valorant Unrated Boost od {price}. Gry nierankingowe w VALORANT rozgrywa booster z wysoką rangą, solo lub duo.",
    lead: "Valorant Unrated Boost daje Ci gry nierankingowe w VALORANT, które rozgrywa booster z wysoką rangą, solo lub w duo. Postępy śledzisz na stronie zamówienia.",
    heading: "Valorant Unrated Boost: postęp bez presji",
    intro: {
      mode: "replace",
      paragraphs: [
        "Valorant Unrated Boost daje Ci gry nierankingowe w VALORANT, które rozgrywa booster z wysoką rangą, solo lub w duo. Postępy śledzisz na stronie zamówienia.",
        "Wybierasz liczbę gier nierankingowych, a booster rozgrywa je na Twoim koncie lub w duo z Tobą."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster z wysoką rangą przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa Valorant Unrated Boost?",
        answer: "Wybierasz liczbę gier nierankingowych, a booster rozgrywa je na Twoim koncie lub w duo z Tobą."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby gier. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "valorant:coaching": {
    h1: "Valorant Coaching | Trening VALORANT na żywo",
    title: "Valorant Coaching: trener z wysoką rangą | LegendsBoost",
    description: "Valorant Coaching od {price}. Sesje 1 na 1 na żywo z trenerem z wysoką rangą: głos i udostępnianie ekranu, od 1 do 10 godzin.",
    lead: "W Valorant Coaching trener z wysoką rangą pracuje z Tobą na żywo przez głos i udostępnianie ekranu, od 1 do 10 godzin, bez potrzeby podawania loginu. Pomaga poprawić konkretne nawyki w grze.",
    heading: "Valorant Coaching: trening na żywo",
    intro: {
      mode: "replace",
      paragraphs: [
        "W Valorant Coaching trener z wysoką rangą pracuje z Tobą na żywo przez głos i udostępnianie ekranu, od 1 do 10 godzin, bez potrzeby podawania loginu. Pomaga poprawić konkretne nawyki w grze.",
        "Wybierasz liczbę godzin, a trener pracuje z Tobą na żywo nad Twoją grą."
      ]
    },
    included: [
      "Sesje na żywo 1 na 1 przez głos i udostępnianie ekranu, od 1 do 10 godzin",
      "Nie potrzebujemy Twojego loginu",
      "Prywatny czat na stronie zamówienia"
    ],
    steps: [
      "Wybierz liczbę godzin.",
      "Zapłać przez Stripe.",
      "Trener z wysoką rangą kontaktuje się z Tobą, zwykle w ciągu godziny.",
      "Ustalacie termin i pracujecie na żywo."
    ],
    faq: [
      {
        question: "Jak działa Valorant Coaching?",
        answer: "Wybierasz liczbę godzin, a trener pracuje z Tobą na żywo nad Twoją grą."
      },
      {
        question: "Czy muszę podawać login?",
        answer: "Nie. Trener pracuje z Tobą na żywo przez głos i udostępnianie ekranu, bez dostępu do Twojego konta."
      },
      {
        question: "Ile trwa sesja?",
        answer: "Wybierasz od 1 do 10 godzin przy zamówieniu."
      },
      {
        question: "Dla kogo jest coaching?",
        answer: "Dla graczy, którzy chcą poprawić konkretne nawyki, zamiast grać za nich."
      }
    ]
  },
  "teamfight-tactics:rank-boost": {
    h1: "TFT Rank Boost | Boost rangi Teamfight Tactics",
    title: "TFT Rank Boost: podnieś rangę | LegendsBoost",
    description: "TFT Rank Boost od {price}. Od obecnej do docelowej rangi z boosterem Challenger. Bezpieczna płatność i śledzenie zamówienia na żywo.",
    lead: "TFT Rank Boost podnosi Twoje konto z obecnej rangi w TFT do docelowej. Mecze rankingowe gra booster Challenger.",
    heading: "TFT Rank Boost: osiągnij wymarzoną rangę",
    intro: {
      mode: "replace",
      paragraphs: [
        "TFT Rank Boost podnosi Twoje konto z obecnej rangi w TFT do docelowej. Mecze rankingowe gra booster Challenger.",
        "Wybierasz obecną i docelową rangę oraz dodatki, a potem płacisz. Booster gra, aż osiągniesz cel."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa TFT Rank Boost?",
        answer: "Wybierasz obecną i docelową rangę oraz dodatki, a potem płacisz. Booster gra, aż osiągniesz cel."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby dywizji i zdobywanych punktów LP. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "teamfight-tactics:win-boost": {
    h1: "TFT Win Boost | Wygrane w Teamfight Tactics",
    title: "TFT Win Boost: wygrane w TFT | LegendsBoost",
    description: "TFT Win Boost od {price}. Ustalona liczba wygranych w Teamfight Tactics z boosterem Challenger. Śledzenie zamówienia na żywo.",
    lead: "W TFT Win Boost zamawiasz ustaloną liczbę wygranych w Teamfight Tactics, a booster Challenger gra na Twoim koncie, aż je zdobędzie.",
    heading: "TFT Win Boost: ustalona liczba wygranych",
    intro: {
      mode: "replace",
      paragraphs: [
        "W TFT Win Boost zamawiasz ustaloną liczbę wygranych w Teamfight Tactics, a booster Challenger gra na Twoim koncie, aż je zdobędzie.",
        "Wybierasz liczbę wygranych, a booster gra, aż je zdobędzie."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa TFT Win Boost?",
        answer: "Wybierasz liczbę wygranych, a booster gra, aż je zdobędzie."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby wygranych. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "teamfight-tactics:placement-boost": {
    h1: "TFT Placement Boost | Mecze kwalifikacyjne Teamfight Tactics",
    title: "TFT Placement Boost: mecze kwalifikacyjne | LegendsBoost",
    description: "TFT Placement Boost od {price}. Mecze kwalifikacyjne w TFT rozgrywa booster Challenger. Śledzenie zamówienia na żywo.",
    lead: "W TFT Placement Boost booster Challenger rozgrywa Twoje pozostałe mecze kwalifikacyjne w Teamfight Tactics, żebyś zaczął sezon od jak najwyższej rangi.",
    heading: "TFT Placement Boost: mocny start sezonu",
    intro: {
      mode: "replace",
      paragraphs: [
        "W TFT Placement Boost booster Challenger rozgrywa Twoje pozostałe mecze kwalifikacyjne w Teamfight Tactics, żebyś zaczął sezon od jak najwyższej rangi.",
        "Wpisujesz tylko mecze, które Ci zostały, a booster rozgrywa je na Twoim koncie."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa TFT Placement Boost?",
        answer: "Wpisujesz tylko mecze, które Ci zostały, a booster rozgrywa je na Twoim koncie."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby pozostałych meczów. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "teamfight-tactics:double-up-boost": {
    h1: "TFT Double Up Boost | Boost Double Up Teamfight Tactics",
    title: "TFT Double Up Boost: awans w Double Up | LegendsBoost",
    description: "TFT Double Up Boost od {price}. Awans w rankingu Double Up z partnerem-boosterem Challenger. Bezpieczna płatność.",
    lead: "TFT Double Up Boost podnosi Twoją rangę w trybie Double Up z partnerem-boosterem Challenger. Wybierasz obecną i docelową rangę, a postępy śledzisz na stronie zamówienia.",
    heading: "TFT Double Up Boost: awans w Double Up",
    intro: {
      mode: "replace",
      paragraphs: [
        "TFT Double Up Boost podnosi Twoją rangę w trybie Double Up z partnerem-boosterem Challenger. Wybierasz obecną i docelową rangę, a postępy śledzisz na stronie zamówienia.",
        "Grasz Double Up z boosterem jako partnerem, aż osiągniesz wybraną rangę."
      ]
    },
    included: [
      "Szyfrowane dane logowania, widoczne tylko dla boostera podczas sesji",
      "Darmowy VPN i tryb offline",
      "Postępy i prywatny czat na stronie zamówienia",
      "Pauza i wznowienie w dowolnym momencie",
      "Zrzuty ekranu po zakończeniu, sprawdzane przez zespół"
    ],
    steps: [
      "Ustaw usługę: wybierz cel i opcje.",
      "Zapłać przez Stripe.",
      "Booster Challenger przejmuje zamówienie, zwykle w ciągu godziny.",
      "Śledź postępy na stronie zamówienia aż do zakończenia."
    ],
    faq: [
      {
        question: "Jak działa TFT Double Up Boost?",
        answer: "Grasz Double Up z boosterem jako partnerem, aż osiągniesz wybraną rangę."
      },
      {
        question: "Ile to trwa?",
        answer: "Zamówienia zwykle ruszają w ciągu godziny. Czas zależy od liczby dywizji i zdobywanych punktów. Opcja Priority Order przesuwa Twoje zamówienie wyżej."
      },
      {
        question: "Czy moje konto jest bezpieczne?",
        answer: "Dane logowania są szyfrowane i widoczne tylko dla boostera podczas gry. VPN i tryb offline są darmowe. Boosting łamie regulamin Riot, więc żadna usługa nie może obiecać zerowego ryzyka."
      },
      {
        question: "Czy mogę grać na swoim koncie w trakcie?",
        answer: "Tak. Wstrzymaj zamówienie na stronie zamówienia i wznów je później. Nie graj rankingowo, gdy trwa sesja boostera."
      }
    ]
  },
  "teamfight-tactics:coaching": {
    h1: "TFT Coaching | Trening Teamfight Tactics na żywo",
    title: "TFT Coaching: trener Challenger na żywo | LegendsBoost",
    description: "TFT Coaching od {price}. Sesje 1 na 1 na żywo z trenerem Challenger: plansza, ekonomia i pozycjonowanie, od 1 do 10 godzin.",
    lead: "W TFT Coaching trener Challenger pracuje z Tobą na żywo przez głos i udostępnianie ekranu, od 1 do 10 godzin, bez potrzeby podawania loginu. Pomaga poprawić planszę, ekonomię i pozycjonowanie.",
    heading: "TFT Coaching: trening na żywo",
    intro: {
      mode: "replace",
      paragraphs: [
        "W TFT Coaching trener Challenger pracuje z Tobą na żywo przez głos i udostępnianie ekranu, od 1 do 10 godzin, bez potrzeby podawania loginu. Pomaga poprawić planszę, ekonomię i pozycjonowanie.",
        "Wybierasz liczbę godzin, a trener pracuje z Tobą na żywo nad Twoją grą."
      ]
    },
    included: [
      "Sesje na żywo 1 na 1 przez głos i udostępnianie ekranu, od 1 do 10 godzin",
      "Nie potrzebujemy Twojego loginu",
      "Prywatny czat na stronie zamówienia"
    ],
    steps: [
      "Wybierz liczbę godzin.",
      "Zapłać przez Stripe.",
      "Trener Challenger kontaktuje się z Tobą, zwykle w ciągu godziny.",
      "Ustalacie termin i pracujecie na żywo."
    ],
    faq: [
      {
        question: "Jak działa TFT Coaching?",
        answer: "Wybierasz liczbę godzin, a trener pracuje z Tobą na żywo nad Twoją grą."
      },
      {
        question: "Czy muszę podawać login?",
        answer: "Nie. Trener pracuje z Tobą na żywo przez głos i udostępnianie ekranu, bez dostępu do Twojego konta."
      },
      {
        question: "Ile trwa sesja?",
        answer: "Wybierasz od 1 do 10 godzin przy zamówieniu."
      },
      {
        question: "Dla kogo jest coaching?",
        answer: "Dla graczy, którzy chcą poprawić konkretne nawyki, zamiast grać za nich."
      }
    ]
  }
}

/** Texts shared by every page of a game: "Challenger" on League of Legends and TFT, "z wysoką rangą" on VALORANT. */
export function sharedCopyPl(gameSlug: string | null) {
  const word = gameSlug === 'valorant' ? 'z wysoką rangą' : 'Challenger'
  return {
    about1: `W LegendsBoost chodzi nam o coś więcej niż wyższą rangę: chcemy, żebyś grał jak najlepiej. Każde zamówienie prowadzi booster lub trener ${word}, więc Twój awans jest płynny, dobrze zaplanowany i wart swojej ceny.`,
    guideStep3: `Booster ${word} przejmuje zamówienie, zwykle w ciągu godziny.`,
    soloText: 'Booster gra na Twoim koncie, gdy Ciebie nie ma. Dane logowania są szyfrowane i widoczne tylko dla boostera podczas sesji, a pauza jest możliwa w każdej chwili.',
    coachText: 'Trener pracuje z Tobą na żywo przez głos i udostępnianie ekranu, od 1 do 10 godzin.',
  }
}
