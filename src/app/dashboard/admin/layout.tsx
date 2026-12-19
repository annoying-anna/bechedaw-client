import { Suspense } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import { Skeleton } from "@/components/ui/skeleton";

const ADMIN_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/admin", icon: "overview", exact: true },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: "users" },
  { label: "Manage Sellers", href: "/dashboard/admin/sellers", icon: "sellers" },
  {
    label: "Manage Listings",
    href: "/dashboard/admin/listings",
    icon: "listings",
  },
  {
    label: "Manage Categories",
    href: "/dashboard/admin/categories",
    icon: "categories",
  },
  { label: "Manage Orders", href: "/dashboard/admin/orders", icon: "orders" },
  {
    label: "Transactions",
    href: "/dashboard/admin/transactions",
    icon: "payments",
  },
  {
    label: "Manage Reviews",
    href: "/dashboard/admin/reviews",
    icon: "reviews",
  },
];

export default function AdminDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="space-y-4 p-8">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardShell
          roleLabel="Admin Dashboard"
          basePath="/dashboard/admin"
          navItems={ADMIN_NAV_ITEMS}
        >
          {children}
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
