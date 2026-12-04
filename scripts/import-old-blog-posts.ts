/**
 * Import the 11 blog posts of the old WordPress site (legendsboost.com, read
 * 2026-12-04) as published English posts with the same address, so the old
 * links (lib/seo/old-site-redirects.ts: /<slug> -> /blog/<slug>) keep working.
 * The text is in scripts/data/old-site-blog-posts.json (Markdown, links to old
 * pages already pointed at this app's pages). Each post goes through
 * createBlogPost (same checks and audit log as the admin editor) and keeps its
 * original publication date. Posts whose address already exists are skipped,
 * so the script can be run again safely.
 *
 * Usage (from the project root):
 *   npx tsx scripts/import-old-blog-posts.ts                 # dry run, no writes
 *   npx tsx scripts/import-old-blog-posts.ts --list-admins   # admin ids (no emails)
 *   npx tsx scripts/import-old-blog-posts.ts --apply \
 *       --admin-id <ADMIN_USER_ID> --confirm-host <DATABASE HOSTNAME>
 */
import "dotenv/config";
import { readFileSync } from "node:fs";
import { join } from "node:path";

(process.env as Record<string, string | undefined>).NODE_ENV ??= "production";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

interface OldPost {
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  publishedAt: string;
  seoTitle: string | null;
  seoDescription: string | null;
  tags: string[];
}

async function main() {
  const { default: prisma } = await import("@/lib/prisma");
  const { createBlogPost, blogPostInputSchema } = await import("@/lib/blog/service");

  const url = new URL(process.env.DATABASE_URL ?? "postgres://unset/unset");
  console.log(`Target database: host=${url.hostname} db=${url.pathname.slice(1)}`);

  try {
    if (flag("--list-admins")) {
      const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true, createdAt: true } });
      for (const a of admins) console.log(`  admin id=${a.id} created=${a.createdAt.toISOString().slice(0, 10)}`);
      return;
    }

    const posts = JSON.parse(readFileSync(join(process.cwd(), "scripts/data/old-site-blog-posts.json"), "utf8")) as OldPost[];
    const inputs = posts.map((p) => ({
      locale: "en" as const,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      body: p.body,
      gameSlug: "league-of-legends",
      tags: p.tags,
      status: "PUBLISHED" as const,
      publishedAt: new Date(p.publishedAt).toISOString(),
      seoTitle: p.seoTitle,
      seoDescription: p.seoDescription,
    }));

    let invalid = 0;
    const todo: typeof inputs = [];
    for (const input of inputs) {
      const check = blogPostInputSchema.safeParse(input);
      const exists = await prisma.blogPost.findFirst({ where: { locale: "en", slug: input.slug }, select: { id: true } });
      const status = !check.success ? `INVALID: ${check.error.issues[0]?.message}` : exists ? "exists, skipped" : "create";
      if (!check.success) invalid++;
      else if (!exists) todo.push(input);
      console.log(`  /blog/${input.slug} [${status}] ${input.publishedAt.slice(0, 10)} ${input.body.split(/\s+/).length} words`);
    }
    if (invalid) throw new Error(`${invalid} post(s) are invalid; nothing written.`);

    if (!flag("--apply")) {
      console.log(`\nDry run: ${todo.length} post(s) would be created. Re-run with --apply --admin-id <id> --confirm-host <host>.`);
      return;
    }
    const adminId = value("--admin-id");
    if (!adminId) throw new Error("--apply needs --admin-id (see --list-admins).");
    if (value("--confirm-host") !== url.hostname) {
      throw new Error(`--confirm-host must equal the target host (${url.hostname}); nothing written.`);
    }

    for (const input of todo) {
      const post = await createBlogPost(adminId, input);
      console.log(`  created /blog/${post.slug} (${post.id})`);
    }
    console.log(`\nDone: ${todo.length} post(s) created.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
