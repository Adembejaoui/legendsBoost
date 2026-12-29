import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getDashboardContext } from "@/lib/dashboard/get-dashboard-context";
import { devLogRedirect, getRoleHomePath } from "@/lib/dashboard/role-routing";
import { BecomeBoosterForm } from "./BecomeBoosterForm";
import { ApplicationStatusView } from "./ApplicationStatusView";
import { hasBoosterAccess } from "@/lib/boosters/status";

export default async function BecomeBoosterPage() {
  const ctx = await getDashboardContext({ includeCustomerProfile: true , includeBoosterProfile: true });
  if (!ctx) {
    devLogRedirect({
      from: "/dashboard/customer/become-booster",
      to: "/login",
      databaseRole: null,
      boosterStatus: null,
      reason: "Unauthenticated: no session",
    });
    redirect("/login");
  }

  const user = ctx.user;
  const boosterStatus = ctx.boosterProfile?.verificationStatus ?? null;
  const applicationStatus =
  ctx.boosterProfile?.verificationStatus ?? null;

  if (user.role === "BOOSTER") {
    devLogRedirect({
      from: "/dashboard/customer/become-booster",
      to: "/dashboard/booster",
      databaseRole: user.role,
      boosterStatus,
      reason: "BOOSTER must use the booster dashboard",
    });
    redirect(getRoleHomePath(user.role));
  }
  if (user.role === "ADMIN") {
    devLogRedirect({
      from: "/dashboard/customer/become-booster",
      to: "/dashboard/admin",
      databaseRole: user.role,
      boosterStatus,
      reason: "ADMIN must use the admin dashboard",
    });
    redirect(getRoleHomePath(user.role));
  }
  if (user.role !== "CUSTOMER") {
    devLogRedirect({
      from: "/dashboard/customer/become-booster",
      to: getRoleHomePath(user.role),
      databaseRole: user.role,
      boosterStatus,
      reason: "Unauthorized role for booster application page",
    });
    redirect(getRoleHomePath(user.role));
  }

  if (hasBoosterAccess(ctx.boosterProfile?.verificationStatus)) {
    devLogRedirect({
      from: "/dashboard/customer/become-booster",
      to: "/dashboard/booster",
      databaseRole: user.role,
      boosterStatus,
      reason: "Approved boosters use the booster dashboard",
    });
    redirect("/dashboard/booster");
  }

  const t = await getTranslations("BoosterForm");
  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-violet-400">{t("eyebrow")}</p>
        <h1 className="mt-2 text-2xl font-bold text-white">{t("title")}</h1>
        <p className="mt-1 text-sm text-zinc-400">{t("subtitle")}</p>
      </div>

     {/* Application status */}
{(applicationStatus === "PENDING" ||
  applicationStatus === "UNDER_REVIEW" ||
  applicationStatus === "NEEDS_INFO" ||
  applicationStatus === "REJECTED") && (
  <ApplicationStatusView
    status={applicationStatus}
    rejectionReason={ctx.boosterProfile?.rejectionReason ?? null}
    reviewNote={ctx.boosterProfile?.reviewNote ?? null}
    canReapply={applicationStatus === "REJECTED"}
  />
)}

{/* Application form */}
{(applicationStatus === null ||
  applicationStatus === "REJECTED" ||
  applicationStatus === "NEEDS_INFO") && (
  <BecomeBoosterForm
    initialName={user.name ?? ""}
    initialEmail={user.email ?? ""}
    initialCountry={ctx.customerProfile?.country ?? ""}
    initialPhone={ctx.customerProfile?.phoneNumber ?? ""}
  />
)}
    </div>
  );
}
