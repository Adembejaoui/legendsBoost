import { redirect } from "next/navigation";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { devLogRedirect, getRoleHomePath } from "@/lib/dashboard/role-routing";
import AvailableOrdersClient from "./AvailableOrdersClient";
import { hasBoosterAccess } from "@/lib/boosters/status";

export default async function AvailableOrdersPage() {
  const ctx = await getDashboardContext({ includeBoosterProfile: true });
  if (!ctx) {
    devLogRedirect({
      from: "/dashboard/booster/available-orders",
      to: "/login",
      databaseRole: null,
      boosterStatus: null,
      reason: "Unauthenticated: no session",
    });
    redirect("/login");
  }
  const user = ctx.user;
  const boosterStatus = ctx.boosterProfile?.verificationStatus ?? null;

  if (user.role === "CUSTOMER") {
    devLogRedirect({
      from: "/dashboard/booster/available-orders",
      to: "/dashboard/customer",
      databaseRole: user.role,
      boosterStatus,
      reason: "CUSTOMER must use the customer dashboard",
    });
    redirect("/dashboard/customer");
  }
  if (user.role === "ADMIN") {
    devLogRedirect({
      from: "/dashboard/booster/available-orders",
      to: "/dashboard/admin",
      databaseRole: user.role,
      boosterStatus,
      reason: "ADMIN must use the admin dashboard",
    });
    redirect("/dashboard/admin");
  }
  if (user.role !== "BOOSTER") {
    devLogRedirect({
      from: "/dashboard/booster/available-orders",
      to: getRoleHomePath(user.role),
      databaseRole: user.role,
      boosterStatus,
      reason: "Unauthorized role for available orders",
    });
    redirect(getRoleHomePath(user.role));
  }
  if (!ctx.boosterProfile || !hasBoosterAccess(ctx.boosterProfile.verificationStatus)) {
    devLogRedirect({
      from: "/dashboard/booster/available-orders",
      to: "/dashboard/booster",
      databaseRole: user.role,
      boosterStatus,
      reason: "Booster profile not approved; booster dashboard renders account status",
    });
    redirect("/dashboard/booster");
  }

  const { getPoolForBooster } = await import("@/lib/pool/service");
  const pool = await getPoolForBooster(user.id);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Available Orders</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Bid on orders (lowest bid wins) or claim one now. Amounts shown are your payout.
        </p>
      </div>
      <AvailableOrdersClient initialOrders={pool.orders} blockedReason={pool.blockedReason} />
    </div>
  );
}
