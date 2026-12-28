import { Barlow_Condensed, Source_Serif_4, Wix_Madefor_Display, Wix_Madefor_Text } from "next/font/google";

export const display = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
});

/** Long-form reading text of blog articles (2026-12-03). */
export const reading = Source_Serif_4({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

/** Service pages ("Dusk" look, 2026-12-28). Arabic falls back to the system font. */
export const duskDisplay = Wix_Madefor_Display({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-dusk-display",
});
export const duskText = Wix_Madefor_Text({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-dusk-text",
});
