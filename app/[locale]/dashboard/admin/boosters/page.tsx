import { redirectToAdminTab } from "@/lib/admin/hub";

/** Moved into the admin dashboard tabs (2026-12-04); old links and bookmarks land on the new place. */
export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; }> }) {
  const sp = await searchParams;
  return redirectToAdminTab("boosters", { view: "directory", status: sp.status, });
}
