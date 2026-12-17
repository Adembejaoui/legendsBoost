/**
 * Links in blog posts, written by the editor's "Link" button (safe for
 * client and server). A link is plain Markdown, `[text](/games)`: site pages
 * are stored without host or language, so every visitor stays in their own
 * language (see BlogMarkdown).
 */
import { routing } from "@/i18n/routing";

export interface LinkTarget {
  group: string;
  label: string;
  href: string;
  /** Articles exist in one language each; other pages in all of them. */
  locale?: string;
  /** Article id, so a post does not offer a link to itself. */
  postId?: string;
}

export interface FoundLink {
  start: number;
  end: number;
  text: string;
  href: string;
}

const LINK = /(!?)\[((?:\\.|[^[\]\\\n])*)\]\(([^()\s]*)\)/g;

/** The Markdown link around the selection or cursor, so it can be changed (images are skipped). */
export function findLinkAt(body: string, start: number, end: number): FoundLink | null {
  for (const m of body.matchAll(LINK)) {
    const from = m.index;
    const to = from + m[0].length;
    if (from > start) break;
    if (!m[1] && end <= to && start < to) return { start: from, end: to, text: unescapeText(m[2]), href: m[3] };
  }
  return null;
}

function unescapeText(text: string): string {
  return text.replace(/\\([[\]])/g, "$1");
}

/** Text with each link replaced by its words. */
export function stripLinks(text: string): string {
  return text.replace(LINK, (all, image: string, words: string) => (image ? all : unescapeText(words)));
}

/** `[text](href)`; links cannot be nested, so links inside the text are flattened. */
export function markdownLink(text: string, href: string): string {
  const words = stripLinks(text).replace(/\s+/g, " ").trim().replace(/\\?([[\]])/g, "\\$1");
  return `[${words}](${href})`;
}

const bareHost = (host: string) => host.toLowerCase().replace(/^www\./, "");
/** Spaces and brackets would end a Markdown link early. */
const encode = (href: string) => href.replace(/\s/g, "%20").replace(/\(/g, "%28").replace(/\)/g, "%29");

/** "/fr/games" -> "/games": the visitor's language is added when the link is shown. */
function withoutLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  return (routing.locales as readonly string[]).includes(first) ? `/${rest.join("/")}` : pathname;
}

/**
 * Cleans an address typed by the admin: a site address (with or without
 * https://www...) becomes a path, "example.com" gets https://, anything that
 * is not a web address is refused. Returns null when it cannot be used.
 */
export function normalizeHref(input: string, siteHost: string): string | null {
  const raw = input.trim();
  if (!raw) return null;
  if (raw.startsWith("#")) return raw.length > 1 ? encode(raw) : null;
  const isPath = raw.startsWith("/") && !raw.startsWith("//");
  const address = isPath
    ? raw
    : /^https?:\/\//i.test(raw)
      ? raw
      : /^[a-z0-9-]+(\.[a-z0-9-]+)+(?=[/?#]|$)/i.test(raw)
        ? `https://${raw}`
        : null;
  if (!address) return null;
  let url: URL;
  try {
    url = new URL(address, `https://${siteHost}`);
  } catch {
    return null;
  }
  if (bareHost(url.host) === bareHost(siteHost)) return encode(withoutLocale(url.pathname) + url.search + url.hash);
  return isPath ? null : encode(url.toString());
}
