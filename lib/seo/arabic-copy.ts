import type { PageCopy, SharedCopy } from './english-copy'

/**
 * Arabic page texts from the client's on-page SEO PDFs 164-186 (2026-12-25):
 * H1, meta title, meta description and the intro right under the H1 ("lead").
 * Same rules as lib/seo/english-copy.ts, which picks the language. The home
 * page (PDF 164) is in lib/content/home/ar.json and messages/ar.json, the All
 * Games page (PDF 168) in messages/ar.json, and the titles and descriptions of
 * the game pages in lib/seo/page-overrides.ts.
 */

export const GAME_COPY_AR: Record<string, PageCopy> = {
  valorant: {
    h1: "Valorant Boost | خدمات بوست VALORANT",
    lead:
      "تفوّق على امتداد السلم التنافسي مع خدمة Valorant Boost لدينا. اختر بوست الرتبة أو الانتصارات أو المباريات غير المصنّفة: تعرض كل خدمة سعر البداية، وتحدد رتبتك والخيارات والإضافات في الخطوة التالية.",
  },
  'league-of-legends': {
    h1: "LoL Boost | خدمات بوست League of Legends",
    lead:
      "دعم في المباريات المصنفة في كل مرحلة من صعودك، مع خدمة LoL Boost لدينا. اختر بوست الرتبة أو الانتصارات أو مباريات التصنيف أو Arena أو الإتقان: تعرض كل خدمة سعر البداية، وتحدد رتبتك والخيارات والإضافات في الخطوة التالية.",
  },
  'teamfight-tactics': {
    h1: "TFT Boost | خدمات بوست Teamfight Tactics",
    lead:
      "العب بذكاء أكبر واصعد إلى الفئة التالية مع خدمة TFT Boost لدينا. تعرض كل خدمة سعر البداية، وتحدد رتبتك والخيارات والإضافات في الخطوة التالية.",
  },
}

export const SERVICE_COPY_AR: Record<string, PageCopy> = {
  'league-of-legends:rank-boost': {
    h1: "LoL Rank Boost | رفع الرتبة League of Legends",
    title: "LoL Rank Boost: ارفع رتبتك بأمان | LegendsBoost",
    description:
      "LoL Rank Boost ابتداءً من {price}. من رتبتك الحالية إلى الرتبة المستهدفة، بلاعب Challenger. فردي أو ثنائي، دفع آمن ومتابعة مباشرة.",
    lead:
      "يرفع LoL Rank Boost حسابك من رتبتك الحالية في League of Legends إلى الرتبة المستهدفة. يلعب بوستر Challenger مبارياتك، وتتبع الفئات والأقسام نظام تصنيف LoL، وتتابع تقدّمك مباشرة.",
  },
  'league-of-legends:placement-boost': {
    h1: "LoL Placement Boost | بوست مباريات التصنيف League of Legends",
    title: "LoL Placement Boost: مباريات التصنيف | LegendsBoost",
    description:
      "LoL Placement Boost ابتداءً من {price}. مباريات التصنيف في بداية الموسم، يلعبها بوستر Challenger. تابع طلبك مباشرة.",
    lead:
      "تحدد مباريات التصنيف أين يبدأ موسمك المصنف. مع LoL Placement Boost يلعب بوستر Challenger مبارياتك المتبقية، حتى 5 في الطلب الواحد، لتبدأ بأفضل رتبة ممكنة.",
  },
  'league-of-legends:level-boost': {
    h1: "LoL Level Boost | بوست مستوى LoL",
    title: "LoL Level Boost: ارفع مستواك بسرعة | LegendsBoost",
    description:
      "LoL Level Boost ابتداءً من {price}. يرتفع مستوى حسابك من مستواك الحالي إلى المستوى الذي تريده (المستوى 30 يفتح المصنف). دفع آمن.",
    lead:
      "يرفع LoL Level Boost مستوى حسابك في League of Legends من مستواك الحالي إلى المستوى الذي تريده. المستوى 30 يفتح المباريات المصنفة، وتتابع طلبك مباشرة.",
  },
  'league-of-legends:normal-matches': {
    h1: "LoL Normal Games Boost | بوست المباريات العادية في LoL",
    title: "LoL Normal Games Boost: مباريات عادية | LegendsBoost",
    description:
      "LoL Normal Games Boost ابتداءً من {price}. مباريات أو انتصارات عادية (غير مصنفة) في League of Legends. دفع آمن ومتابعة مباشرة.",
    lead:
      "يمنحك LoL Normal Games Boost مباريات أو انتصارات عادية (غير مصنفة) في League of Legends مع تفضيلات اختيارية لأنماط اللعب.",
  },
  'league-of-legends:win-boost': {
    h1: "LoL Net Win Boost | بوست الانتصارات الصافية League of Legends",
    title: "LoL Net Win Boost: انتصارات صافية مصنفة | LegendsBoost",
    description:
      "LoL Net Win Boost ابتداءً من {price}. عدد محدد من الانتصارات الصافية المصنفة، بلاعب Challenger. دفع آمن ومتابعة مباشرة.",
    lead:
      "يمنحك LoL Net Win Boost عددًا محددًا من الانتصارات الصافية المصنفة في League of Legends: يلعب بوستر Challenger على حسابك حتى تحقيق الهدف.",
  },
  'league-of-legends:arena-boost': {
    h1: "LoL Arena Boost | بوست Arena في LoL",
    title: "LoL Arena Boost: المركز الأول | LegendsBoost",
    description:
      "LoL Arena Boost ابتداءً من {price}. انتصارات Arena (المركز الأول) على حسابك أو مع محترف. دفع آمن ومتابعة مباشرة.",
    lead:
      "يمنحك LoL Arena Boost انتصارات في وضع Arena (المركز الأول) في League of Legends، على حسابك أو مع محترف.",
  },
  'league-of-legends:champion-mastery': {
    h1: "LoL Champion Mastery Boost | بوست إتقان البطل في LoL",
    title: "LoL Champion Mastery Boost: إتقان البطل | LegendsBoost",
    description:
      "LoL Champion Mastery Boost ابتداءً من {price}. ارفع إتقان بطل محدد في League of Legends مع بوستر Challenger. تابع طلبك مباشرة.",
    lead:
      "يرفع LoL Champion Mastery Boost مستوى إتقان بطل محدد في League of Legends إلى المستوى الذي تختاره.",
  },
  'league-of-legends:coaching': {
    h1: "LoL Coaching | تدريب League of Legends مباشر",
    title: "LoL Coaching: مدرب Challenger مباشر | LegendsBoost",
    description:
      "LoL Coaching ابتداءً من {price}. تدريب مباشر فردي مع مدرب Challenger: يراجع مبارياتك ويعطيك خطة واضحة للتقدم.",
    lead:
      "تدريب مباشر فردي مع مدرب Challenger: يشاهدك وأنت تلعب، ويراجع مبارياتك ويعطيك خطة واضحة للتقدم في League of Legends.",
  },
  'valorant:rank-boost': {
    h1: "Valorant Rank Boost | رفع الرتبة VALORANT",
    title: "Valorant Rank Boost: ارفع رتبتك | LegendsBoost",
    description:
      "Valorant Rank Boost ابتداءً من {price}. من رتبتك التنافسية الحالية إلى الرتبة المستهدفة، بلاعب برتبة عالية. فردي أو ثنائي، متابعة مباشرة.",
    lead:
      "يرفع Valorant Rank Boost حسابك من رتبتك التنافسية الحالية في VALORANT إلى الرتبة المستهدفة. يتولى لاعب برتبة عالية المباريات لتوفّر على نفسك العناء، وتتبع الفئات النظام التنافسي في VALORANT.",
  },
  'valorant:win-boost': {
    h1: "Valorant Win Boost | بوست الانتصارات VALORANT",
    title: "Valorant Win Boost: انتصارات تنافسية | LegendsBoost",
    description:
      "Valorant Win Boost ابتداءً من {price}. عدد محدد من الانتصارات التنافسية، يلعبها معزّز برتبة عالية. دفع آمن ومتابعة مباشرة.",
    lead:
      "مع Valorant Win Boost تطلب عدد الانتصارات التنافسية الذي تحتاجه، ويلعب معزّز برتبة عالية على حسابك حتى تكتمل. تُحتسب الانتصارات فقط.",
  },
  'valorant:placement-boost': {
    h1: "Valorant Placement Boost | بوست مباريات التصنيف VALORANT",
    title: "Valorant Placement Boost: مباريات التصنيف | LegendsBoost",
    description:
      "Valorant Placement Boost ابتداءً من {price}. مباريات التصنيف التنافسية يلعبها معزّز برتبة عالية، حتى 5 في الطلب الواحد.",
    lead:
      "مع Valorant Placement Boost يلعب معزّز برتبة عالية مباريات التصنيف التنافسية المتبقية على حسابك، حتى 5 في الطلب الواحد.",
  },
  'valorant:unrated-matches': {
    h1: "Valorant Unrated Boost | المباريات غير المصنفة VALORANT",
    title: "Valorant Unrated Boost: مباريات غير مصنفة | LegendsBoost",
    description:
      "Valorant Unrated Boost ابتداءً من {price}. مباريات غير مصنفة في VALORANT يلعبها معزّز برتبة عالية. دفع آمن ومتابعة مباشرة.",
    lead:
      "يمنحك Valorant Unrated Boost مباريات غير مصنفة في VALORANT يلعبها معزّز برتبة عالية، مع متابعة مباشرة لطلبك.",
  },
  'valorant:coaching': {
    h1: "Valorant Coaching | تدريب VALORANT مباشر",
    title: "Valorant Coaching: مدرب برتبة عالية | LegendsBoost",
    description:
      "Valorant Coaching ابتداءً من {price}. تدريب مباشر فردي مع مدرب برتبة عالية: يراجع مبارياتك ويعطيك خطة واضحة للتقدم.",
    lead:
      "تدريب مباشر فردي مع مدرب برتبة عالية: يشاهدك وأنت تلعب، ويراجع مبارياتك ويعطيك خطة واضحة للتقدم في VALORANT.",
  },
  'teamfight-tactics:rank-boost': {
    h1: "TFT Rank Boost | رفع الرتبة Teamfight Tactics",
    title: "TFT Rank Boost: ارفع رتبتك | LegendsBoost",
    description:
      "TFT Rank Boost ابتداءً من {price}. من رتبتك الحالية في TFT إلى الرتبة المستهدفة، بلاعب Challenger. دفع آمن ومتابعة مباشرة.",
    lead:
      "يرفع TFT Rank Boost حسابك من رتبتك الحالية في TFT إلى الرتبة المستهدفة. يلعب لاعب Challenger مبارياتك المصنّفة بتشكيلات قوية واقتصاد جيد.",
  },
  'teamfight-tactics:win-boost': {
    h1: "TFT Win Boost | بوست الانتصارات Teamfight Tactics",
    title: "TFT Win Boost: انتصارات في TFT | LegendsBoost",
    description:
      "TFT Win Boost ابتداءً من {price}. عدد محدد من الانتصارات في Teamfight Tactics، يلعبها معزّز Challenger. تابع طلبك مباشرة.",
    lead:
      "مع TFT Win Boost تطلب عدد انتصارات Teamfight Tactics الذي تحتاجه، ويلعب معزّز Challenger على حسابك حتى تكتمل.",
  },
  'teamfight-tactics:placement-boost': {
    h1: "TFT Placement Boost | بوست مباريات التصنيف Teamfight Tactics",
    title: "TFT Placement Boost: مباريات التصنيف | LegendsBoost",
    description:
      "TFT Placement Boost ابتداءً من {price}. مباريات التصنيف يلعبها معزّز Challenger، حتى 5 في الطلب الواحد. تابع طلبك مباشرة.",
    lead:
      "مع TFT Placement Boost يلعب معزّز Challenger مباريات التصنيف المتبقية في Teamfight Tactics على حسابك، حتى 5 في الطلب الواحد، ليبدأ موسمك بأفضل رتبة ممكنة.",
  },
  'teamfight-tactics:double-up-boost': {
    h1: "TFT Double Up Boost | بوست Double Up Teamfight Tactics",
    title: "TFT Double Up Boost: اصعد في Double Up | LegendsBoost",
    description:
      "TFT Double Up Boost ابتداءً من {price}. اصعد في سلم Double Up من رتبتك الحالية إلى الرتبة المستهدفة مع معزّز Challenger.",
    lead:
      "يرفع TFT Double Up Boost رتبتك في سلم Double Up من رتبتك الحالية إلى الرتبة المستهدفة. يلعب معزّز Challenger مباريات Double Up حتى الوصول إلى هدفك، وتُدار الأقسام تلقائيًا.",
  },
  'teamfight-tactics:coaching': {
    h1: "TFT Coaching | تدريب TFT مباشر",
    title: "TFT Coaching: مدرب Challenger مباشر | LegendsBoost",
    description:
      "TFT Coaching ابتداءً من {price}. تدريب مباشر فردي مع مدرب Challenger: يراجع مبارياتك ويعطيك خطة واضحة للتقدم.",
    lead:
      "تدريب مباشر فردي مع مدرب Challenger: يشاهدك وأنت تلعب، ويراجع مبارياتك ويعطيك خطة واضحة للتقدم في Teamfight Tactics.",
  },
}

/** Shared texts: "Challenger" on League of Legends and TFT, "برتبة عالية" on VALORANT and /games. */
export function sharedCopyAr(gameSlug: string | null): SharedCopy {
  const word = gameSlug === null || gameSlug === 'valorant' ? 'برتبة عالية' : 'Challenger'
  return {
    about1: `في LegendsBoost، هدفنا أبعد من رتبة أعلى: نريد مساعدتك على اللعب بأفضل مستوى لديك. يتولى كل طلب معزّز أو مدرّب ${word}، لتكون رحلة صعودك سلسة ومدروسة وتستحق العناء.`,
    guideStep3: `يتولى معزّز أو مدرّب ${word} طلبك، عادةً خلال ساعة.`,
    soloText: `يلعب بوستر ${word} على حسابك أثناء غيابك. بيانات دخولك مشفّرة ولا يراها إلا البوستر أثناء الجلسة. أوقف الطلب مؤقتًا متى أردت اللعب.`,
    coachText: `يعمل معك مدرب ${word} مباشرة صوتيًا مع مشاركة الشاشة، من ساعة إلى 10 ساعات. لا تشارك بيانات دخولك أبدًا.`,
  }
}
