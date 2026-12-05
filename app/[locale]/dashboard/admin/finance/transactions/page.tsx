import { redirectToAdminTab } from "@/lib/admin/hub";

/** Moved into the admin dashboard tabs (2026-12-04); old links and bookmarks land on the new place. */
export default async function Page({ searchParams }: { searchParams: Promise<{ orderId?: string; boosterId?: string; cursor?: string; }> }) {
  const sp = await searchParams;
  return redirectToAdminTab("finance", { view: "ledger", orderId: sp.orderId, boosterId: sp.boosterId, cursor: sp.cursor, });
}
