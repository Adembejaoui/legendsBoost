/**
 * Delete completion-proof and progress screenshots whose order no longer
 * exists (2026-12-02: left over after the test data was cleared).
 *
 * Files live in the private bucket "order-proofs" as <orderId>/<file>.
 * A folder is an orphan when no order with that id exists. Nothing else is
 * touched. Deletion is permanent.
 *
 * Usage (from the project root):
 *   npx tsx scripts/cleanup-orphan-proofs.ts            # dry run: list only
 *   npx tsx scripts/cleanup-orphan-proofs.ts --apply    # delete the orphans
 */
import "dotenv/config";

(process.env as Record<string, string | undefined>).NODE_ENV ??= "production";

async function main() {
  const apply = process.argv.includes("--apply");
  const { default: prisma } = await import("@/lib/prisma");
  const { getSupabaseAdmin } = await import("@/lib/supabase/server");
  const { PROOF_BUCKET } = await import("@/lib/storage/order-proofs");
  const admin = getSupabaseAdmin();
  if (!admin) throw new Error("Supabase storage is not configured (SUPABASE_SERVICE_ROLE_KEY).");
  const storage = admin.storage.from(PROOF_BUCKET);
  try {
    const folders: string[] = [];
    for (let offset = 0; ; offset += 1000) {
      const { data, error } = await storage.list("", { limit: 1000, offset });
      if (error) throw new Error(`List failed: ${error.message}`);
      folders.push(...(data ?? []).filter((e) => e.id === null).map((e) => e.name));
      if (!data || data.length < 1000) break;
    }
    const existing = new Set(
      (await prisma.order.findMany({ where: { id: { in: folders } }, select: { id: true } })).map((o) => o.id)
    );
    const orphans = folders.filter((f) => !existing.has(f));
    const files: string[] = [];
    for (const folder of orphans) {
      const { data, error } = await storage.list(folder, { limit: 1000 });
      if (error) throw new Error(`List failed for ${folder}: ${error.message}`);
      files.push(...(data ?? []).filter((e) => e.id !== null).map((e) => `${folder}/${e.name}`));
    }
    console.log(`Bucket ${PROOF_BUCKET}: ${folders.length} order folder(s), ${orphans.length} without an order, ${files.length} file(s) to delete.`);
    if (!apply) {
      console.log("Dry run: nothing deleted. Re-run with --apply to delete them (permanent).");
      return;
    }
    for (let i = 0; i < files.length; i += 100) {
      const { error } = await storage.remove(files.slice(i, i + 100));
      if (error) throw new Error(`Delete failed: ${error.message}`);
    }
    console.log(`Deleted ${files.length} file(s).`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
