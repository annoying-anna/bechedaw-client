import { Suspense } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import { Skeleton } from "@/components/ui/skeleton";

const SELLER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/seller", icon: "overview", exact: true },
  { label: "My Listings", href: "/dashboard/seller/listings", icon: "listings" },
  {
    label: "Create Listing",
    href: "/dashboard/seller/listings/create",
    icon: "create",
  },
  { label: "My Sales", href: "/dashboard/seller/sales", icon: "sales" },
  {
    label: "My Purchases",
    href: "/dashboard/seller/purchases",
    icon: "purchases",
  },
  {
    label: "My Payments",
    href: "/dashboard/seller/payments",
    icon: "payments",
  },
  { label: "Profile", href: "/dashboard/seller/profile", icon: "profile" },
];

export default function SellerDashboardLayout({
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
      <ProtectedRoute allowedRoles={["seller"]} requireApprovedSeller>
        <DashboardShell
          roleLabel="Seller Dashboard"
          basePath="/dashboard/seller"
          navItems={SELLER_NAV_ITEMS}
        >
          {children}
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
