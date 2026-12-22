import { getGames } from "@/lib/catalog/games";
import { gameServices } from "@/lib/catalog/game-services";
import { getServiceTemplate } from "@/lib/catalog/service-templates";
import { listLinkableArticles } from "@/lib/blog/service";
import type { LinkTarget } from "@/lib/blog/links";
import { gamePath, servicePath } from "@/lib/seo/short-paths";
import { siteUrl } from "@/lib/site/url";

const PAGES: LinkTarget[] = [
  { group: "Pages", label: "Home", href: "/" },
  { group: "Pages", label: "All games", href: "/games" },
  { group: "Pages", label: "Blog", href: "/blog" },
  { group: "Pages", label: "About", href: "/about" },
  { group: "Pages", label: "Create an account", href: "/register" },
  { group: "Pages", label: "Sign in", href: "/login" },
  { group: "Pages", label: "Terms", href: "/terms" },
  { group: "Pages", label: "Privacy", href: "/privacy" },
];

/** Games, "game/service" choices and link destinations for the blog editor. */
export async function blogEditorOptions() {
  const games = getGames().map((g) => ({ slug: g.slug, name: g.name }));
  const offers = gameServices
    .filter((s) => s.visibility !== "hidden")
    .map((s) => ({
      value: `${s.gameSlug}/${s.serviceSlug}`,
      label: `${games.find((g) => g.slug === s.gameSlug)?.name ?? s.gameSlug} · ${s.title ?? getServiceTemplate(s.serviceSlug)?.title ?? s.serviceSlug}`,
      href: servicePath(s.gameSlug, s.serviceSlug),
    }));
  const articles = await listLinkableArticles();
  const linkTargets: LinkTarget[] = [
    ...PAGES,
    ...games.map((g) => ({ group: "Games", label: g.name, href: gamePath(g.slug) })),
    ...offers.map((s) => ({ group: "Services", label: s.label, href: s.href })),
    ...articles.map((a) => ({ group: "Articles", label: a.title, href: `/blog/${a.slug}`, locale: a.locale, postId: a.id })),
  ];
  return { games, services: offers.map(({ value, label }) => ({ value, label })), linkTargets, siteHost: siteUrl().host };
}
