import { Barlow_Condensed, Source_Serif_4 } from "next/font/google";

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
