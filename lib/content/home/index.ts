import en from "./en.json";
import fr from "./fr.json";
import de from "./de.json";
import es from "./es.json";
import ar from "./ar.json";
import sv from "./sv.json";
import nb from "./nb.json";
import pl from "./pl.json";
import ru from "./ru.json";
import it from "./it.json";

/**
 * Long home page texts (client PDFs 2026-12-04): the League of Legends
 * introduction, the scrollable buying guide and the 30 FAQs, one file per
 * language. Kept out of messages/<lang>.json so this text is not sent to
 * the browser on every page.
 */
export type HomeContent = {
  intro: { title: string; paras: string[] };
  sections: { title: string; paras: string[] }[];
  faq: { group: string; items: { q: string; a: string[] }[] }[];
  guide: { title: string; parts: { title: string; paras: string[] }[] };
};

const CONTENT: Record<string, HomeContent> = { en, fr, de, es, ar, sv, nb, it, pl, ru };

export function getHomeContent(locale: string): HomeContent {
  return CONTENT[locale] ?? CONTENT.en;
}
