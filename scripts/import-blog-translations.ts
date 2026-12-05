/**
 * Import the translated blog posts in scripts/data/blog-translations/<locale>/<english-slug>.md
 * as published posts linked to their English original (same translation group,
 * so the language switcher and hreflang tags pick them up).
 *
 * File format: header lines `slug:`, `title:`, `excerpt:`, `seoTitle:`,
 * `seoDescription:`, then a line `---`, then the Markdown body. The file name is
 * the slug of the English post it translates; tags are copied from that post.
 * Each post goes through createBlogPost (same checks and audit log as the admin
 * editor). A translation that already exists is skipped, or updated with
 * --update when its text differs, so the script can be run again safely.
 *
 * Usage (from the project root):
 *   npx tsx scripts/import-blog-translations.ts [--update]          # dry run, no writes
 *   npx tsx scripts/import-blog-translations.ts --apply [--update] \
 *       --admin-id <ADMIN_USER_ID> --confirm-host <DATABASE HOSTNAME>
 * Admin ids: npx tsx scripts/import-old-blog-posts.ts --list-admins
 */
import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

(process.env as Record<string, string | undefined>).NODE_ENV ??= "production";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const ROOT = join(process.cwd(), "scripts/data/blog-translations");
const HEADER_KEYS = ["slug", "title", "excerpt", "seoTitle", "seoDescription"] as const;

interface Translation {
  locale: string;
  sourceSlug: string;
  fields: Record<(typeof HEADER_KEYS)[number], string>;
  body: string;
}

function readTranslations(): Translation[] {
  const out: Translation[] = [];
  for (const locale of readdirSync(ROOT).sort()) {
    for (const file of readdirSync(join(ROOT, locale)).filter((f) => f.endsWith(".md")).sort()) {
      const text = readFileSync(join(ROOT, locale, file), "utf8").replace(/\r\n/g, "\n");
      const split = text.indexOf("\n---\n");
      if (split < 0) throw new Error(`${locale}/${file}: missing the --- line after the header.`);
      const fields = {} as Translation["fields"];
      for (const line of text.slice(0, split).split("\n")) {
        const m = /^(\w+):\s*(.*)$/.exec(line);
        if (!m || !(HEADER_KEYS as readonly string[]).includes(m[1])) throw new Error(`${locale}/${file}: bad header line "${line}".`);
        fields[m[1] as (typeof HEADER_KEYS)[number]] = m[2].trim();
      }
      for (const k of HEADER_KEYS) if (!fields[k]) throw new Error(`${locale}/${file}: missing "${k}".`);
      out.push({ locale, sourceSlug: file.replace(/\.md$/, ""), fields, body: text.slice(split + 5).trim() + "\n" });
    }
  }
  return out;
}

async function main() {
  const { default: prisma } = await import("@/lib/prisma");
  const { createBlogPost, updateBlogPost, blogPostInputSchema } = await import("@/lib/blog/service");
  const update = flag("--update");

  const url = new URL(process.env.DATABASE_URL ?? "postgres://unset/unset");
  console.log(`Target database: host=${url.hostname} db=${url.pathname.slice(1)}`);

  try {
    const translations = readTranslations();
    let problems = 0;
    const todo: { sourceId: string; input: Record<string, unknown> }[] = [];
    const changed: { id: string; input: Record<string, unknown> }[] = [];

    for (const t of translations) {
      const source = await prisma.blogPost.findFirst({
        where: { locale: "en", slug: t.sourceSlug },
        select: { id: true, translationGroup: true, tags: true, gameSlug: true },
      });
      const label = `  /${t.locale}/blog/${t.fields.slug}`;
      if (!source) {
        problems++;
        console.log(`${label} [NO ENGLISH POST "${t.sourceSlug}"]`);
        continue;
      }
      const input = {
        locale: t.locale,
        slug: t.fields.slug,
        title: t.fields.title,
        excerpt: t.fields.excerpt,
        body: t.body,
        gameSlug: source.gameSlug ?? "league-of-legends",
        tags: source.tags,
        status: "PUBLISHED" as const,
        seoTitle: t.fields.seoTitle,
        seoDescription: t.fields.seoDescription,
      };
      const check = blogPostInputSchema.safeParse(input);
      if (!check.success) {
        problems++;
        console.log(`${label} [INVALID: ${check.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}]`);
        continue;
      }
      const exists = await prisma.blogPost.findFirst({
        where: { translationGroup: source.translationGroup, locale: t.locale },
        select: { id: true, slug: true, title: true, excerpt: true, body: true, seoTitle: true, seoDescription: true },
      });
      const differs =
        !!exists &&
        (exists.slug !== input.slug ||
          exists.title !== input.title ||
          exists.excerpt !== input.excerpt ||
          exists.body !== input.body ||
          exists.seoTitle !== input.seoTitle ||
          exists.seoDescription !== input.seoDescription);
      const status = !exists ? "create" : !differs ? "exists, unchanged" : update ? "update" : "exists, text differs (use --update)";
      if (!exists) todo.push({ sourceId: source.id, input });
      else if (differs && update) changed.push({ id: exists.id, input });
      console.log(`${label} [${status}] ${input.body.split(/\s+/).length} words`);
    }
    if (problems) throw new Error(`${problems} translation(s) cannot be imported; nothing written.`);

    if (!flag("--apply")) {
      console.log(`\nDry run: ${todo.length} translation(s) would be created, ${changed.length} updated. Re-run with --apply --admin-id <id> --confirm-host <host>.`);
      return;
    }
    const adminId = value("--admin-id");
    if (!adminId) throw new Error("--apply needs --admin-id.");
    if (value("--confirm-host") !== url.hostname) {
      throw new Error(`--confirm-host must equal the target host (${url.hostname}); nothing written.`);
    }

    for (const { sourceId, input } of todo) {
      const post = await createBlogPost(adminId, input, sourceId);
      console.log(`  created /${post.locale}/blog/${post.slug} (${post.id})`);
    }
    for (const { id, input } of changed) {
      const post = await updateBlogPost(adminId, id, input);
      console.log(`  updated /${post.locale}/blog/${post.slug}`);
    }
    console.log(`\nDone: ${todo.length} translation(s) created, ${changed.length} updated.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
