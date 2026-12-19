import { Suspense } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/DashboardShell";
import { Skeleton } from "@/components/ui/skeleton";

const USER_NAV_ITEMS: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard/user", icon: "overview", exact: true },
  { label: "My Orders", href: "/dashboard/user/orders", icon: "orders" },
  { label: "Wishlist", href: "/dashboard/user/wishlist", icon: "wishlist" },
  { label: "My Payments", href: "/dashboard/user/payments", icon: "payments" },
  { label: "My Reviews", href: "/dashboard/user/reviews", icon: "reviews" },
  {
    label: "Become a Seller",
    href: "/dashboard/user/become-seller",
    icon: "seller",
  },
  { label: "Profile", href: "/dashboard/user/profile", icon: "profile" },
];

export default function UserDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="p-8 space-y-4">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <ProtectedRoute allowedRoles={["user"]}>
        <DashboardShell
          roleLabel="User Dashboard"
          basePath="/dashboard/user"
          navItems={USER_NAV_ITEMS}
        >
          {children}
        </DashboardShell>
      </ProtectedRoute>
    </Suspense>
  );
}
