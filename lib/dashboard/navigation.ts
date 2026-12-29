import {
  LayoutDashboard,
  Package,
  History,
  User,
  Gamepad2,
  ClipboardList,
  Clock,
  Calendar,
  Shield,
  Users,
  Settings,
  Wallet,
  Bell,
  LifeBuoy,
  Newspaper,
} from "lucide-react";
import type { UserRole } from "@/lib/auth/permissions";

export type { UserRole };

export interface DashboardNavItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  description?: string;
  section?: string;
}

export const iconMap: Record<string, any> = {
  LayoutDashboard,
  Package,
  History,
  User,
  Gamepad2,
  ClipboardList,
  Clock,
  Calendar,
  Shield,
  Users,
  Settings,
  Wallet,
  Bell,
  LifeBuoy,
  Newspaper,
};

export const navigationByRole: Record<UserRole, DashboardNavItem[]> = {
  CUSTOMER: [
    // One page for current and past orders (client 2026-11-25): Overview,
    // My Orders and Order History all opened the same list. Active by default;
    // the Completed / Cancelled / All tabs are the history.
    { id: "customer-orders", label: "My Orders", href: "/dashboard/customer", icon: "Package" },
    { id: "customer-notifications", label: "Notifications", href: "/dashboard/notifications", icon: "Bell" },
    { id: "customer-cashback", label: "Cashback", href: "/dashboard/customer/cashback", icon: "Wallet" },
    { id: "customer-profile", label: "My Profile", href: "/dashboard/customer/profile", icon: "User" },
    { id: "customer-browse", label: "Browse Games", href: "/games", icon: "Gamepad2" },
  ],
  BOOSTER: [
    {
      id: "overview",
      label: "Overview",
      href: "/dashboard/booster",
      icon: "LayoutDashboard",
    },
    {
      id: "available-orders",
      label: "Available Orders",
      href: "/dashboard/booster/available-orders",
      icon: "ClipboardList",
    },
    {
      id: "claimed-orders",
      label: "Claimed Orders",
      href: "/dashboard/booster/claimed-orders",
      icon: "Package",
    },
    {
      id: "booster-notifications",
      label: "Notifications",
      href: "/dashboard/notifications",
      icon: "Bell",
    },
    {
      id: "profile",
      label: "Profile",
      href: "/dashboard/booster/profile",
      icon: "User",
    },
    {
      id: "cashout",
      label: "Payments",
      href: "/dashboard/booster/cashout",
      icon: "Wallet",
    },
    {
      id: "booster-rules",
      label: "Fines/Abandoned Orders",
      href: "/dashboard/booster/rules",
      icon: "Shield",
    },
  ],
  // Affiliates (2026-12-29): own link, results, commission and payouts only.
  AFFILIATE: [
    { id: "affiliate-overview", label: "Overview", href: "/dashboard/affiliate", icon: "LayoutDashboard" },
    { id: "affiliate-commissions", label: "Commissions", href: "/dashboard/affiliate/commissions", icon: "History" },
    { id: "affiliate-payouts", label: "Payouts", href: "/dashboard/affiliate/payouts", icon: "Wallet" },
    { id: "affiliate-notifications", label: "Notifications", href: "/dashboard/notifications", icon: "Bell" },
    { id: "affiliate-rules", label: "Rules", href: "/dashboard/affiliate/rules", icon: "Shield" },
    { id: "affiliate-profile", label: "Profile", href: "/dashboard/affiliate/profile", icon: "User" },
  ],
  // One admin page with tabs (2026-12-04): each item opens a tab of /dashboard/admin.
  // Notifications: the bell in the header.
  ADMIN: [
    { id: "admin-todo", label: "To do", href: "/dashboard/admin", icon: "LayoutDashboard" },
    { id: "admin-orders", label: "Orders", href: "/dashboard/admin?tab=orders", icon: "Package" },
    { id: "admin-boosters", label: "Boosters & users", href: "/dashboard/admin?tab=boosters", icon: "Shield" },
    { id: "admin-finance", label: "Finance", href: "/dashboard/admin?tab=finance", icon: "Wallet" },
    { id: "admin-support", label: "Support", href: "/dashboard/admin?tab=support", icon: "LifeBuoy" },
    { id: "admin-more", label: "Blog, emails & settings", href: "/dashboard/admin?tab=more", icon: "Settings" },
  ],
};

export function getNavigation(role: UserRole) {
  return navigationByRole[role] ?? [];
}
