/**
 * Apply the client price files of 2026-12-28 (lib/pricing/client-prices-2026-12.ts)
 * through the normal admin path: createServicePriceVersion validates each
 * price against the catalog, RETIRES the current active version, creates the
 * next ACTIVE version (in EUR) and writes one SERVICE_PRICE_CREATED
 * financialAuditLog row. Extras and modes are copied from the version replaced.
 *
 * Existing orders are not affected: each keeps the price snapshot it was paid
 * with. It never touches orders, payments, ledger, users or commission.
 *
 * Usage (from the project root):
 *   npx tsx scripts/apply-client-prices-2026-12.ts                 # dry run, no writes
 *   npx tsx scripts/apply-client-prices-2026-12.ts --list-admins   # admin ids (no emails)
 *   npx tsx scripts/apply-client-prices-2026-12.ts --apply \
 *       --admin-id <ADMIN_USER_ID> --confirm-host <DATABASE HOSTNAME>
 */
import "dotenv/config";

(process.env as Record<string, string | undefined>).NODE_ENV ??= "production";

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

const eur = (cents: number) => `EUR ${(cents / 100).toFixed(2)}`;

async function main() {
  const { default: prisma } = await import("@/lib/prisma");
  const { CLIENT_PRICE_SPECS, buildClientPriceInput } = await import("@/lib/pricing/client-prices-2026-12");
  const { parseServicePriceRow, validateServicePriceAgainstCatalog } = await import("@/lib/pricing/price-config");
  const { createServicePriceVersion } = await import("@/lib/pricing/admin.service");

  const url = new URL(process.env.DATABASE_URL ?? "postgres://unset/unset");
  console.log(`Target database: host=${url.hostname} db=${url.pathname.slice(1)}`);

  try {
    if (flag("--list-admins")) {
      const admins = await prisma.user.findMany({ where: { role: "ADMIN" }, select: { id: true, createdAt: true } });
      for (const a of admins) console.log(`  admin id=${a.id} created=${a.createdAt.toISOString().slice(0, 10)}`);
      return;
    }

    const active = await prisma.servicePrice.findMany({ where: { status: "ACTIVE" } });
    const byKey = new Map(active.map((r) => [`${r.gameSlug}:${r.serviceSlug}`, r]));

    const inputs = [];
    let invalid = 0;
    console.log(`\nPlanned prices (${Object.keys(CLIENT_PRICE_SPECS).length}):`);
    for (const key of Object.keys(CLIENT_PRICE_SPECS)) {
      const [gameSlug, serviceSlug] = key.split(":");
      const row = byKey.get(key);
      const previous = row ? parseServicePriceRow(row) : null;
      let errors: string[];
      try {
        const input = buildClientPriceInput(gameSlug, serviceSlug, previous);
        errors = validateServicePriceAgainstCatalog(input);
        inputs.push(input);
        const steps = Object.entries(input.stepAmounts ?? {}).map(([k, v]) => `${k} ${eur(v)}`).join(", ");
        const extras = Object.entries(input.optionPricing)
          .map(([id, a]) => `${id}=${a.type === "bps" ? `+${a.bps / 100}%` : a.amount ? eur(a.amount) : "free"}`)
          .join(" ");
        const modes = Object.entries(input.modePricing)
          .map(([id, a]) => `${id}=${a.type === "bps" ? `+${a.bps / 100}%` : a.amount ? eur(a.amount) : "0"}`)
          .join(" ");
        const status = errors.length ? `INVALID: ${errors.join("; ")}` : row ? `replace v${row.version} (${row.currency}) -> v${row.version + 1} (EUR)` : "create v1";
        console.log(`\n  ${key} [${status}]\n    ${eur(input.unitAmount ?? 0)} per ${input.unitFieldKey} (default / unranked)`);
        if (steps) console.log(`    by rank or level: ${steps}`);
        console.log(`    extras: ${extras || "none"}\n    modes: ${modes || "none"}`);
      } catch (e) {
        errors = [(e as Error).message];
        console.log(`\n  ${key} [INVALID: ${errors[0]}]`);
      }
      if (errors.length) invalid++;
    }
    if (invalid) throw new Error(`${invalid} price(s) are invalid; nothing written.`);

    if (!flag("--apply")) {
      console.log("\nDry run: nothing was written. Re-run with --apply --admin-id <id> --confirm-host <host>.");
      return;
    }
    const adminId = value("--admin-id");
    if (!adminId) throw new Error("--apply needs --admin-id (see --list-admins).");
    if (value("--confirm-host") !== url.hostname) {
      throw new Error(`--confirm-host must equal the target host (${url.hostname}); nothing written.`);
    }

    let created = 0;
    for (const input of inputs) {
      const row = await createServicePriceVersion(adminId, input);
      created++;
      console.log(`  ${input.gameSlug}:${input.serviceSlug} -> v${row.version} (${row.id})`);
    }
    console.log(`\nDone: ${created} price version(s) created; previous versions retired.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
