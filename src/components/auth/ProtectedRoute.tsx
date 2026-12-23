"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Clock, Home, RefreshCw, ShieldAlert, ShoppingCart } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserRole } from "@/types";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
  requireApprovedSeller?: boolean;
}

function AuthLoadingSkeleton() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </div>
  );
}

export function ProtectedRoute({
  children,
  allowedRoles,
  requireApprovedSeller = false,
}: ProtectedRouteProps) {
  const { user, isLoading, refreshSession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isRoleBlocked =
    Boolean(user) &&
    allowedRoles !== undefined &&
    !allowedRoles.includes(user!.role);

  const isPendingOrRejectedSeller =
    Boolean(user) &&
    requireApprovedSeller &&
    user!.role === "seller" &&
    user!.sellerStatus !== "approved";

  const isUnauthorizedSellerAccess =
    Boolean(user) && requireApprovedSeller && user!.role !== "seller";

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      const target = pathname
        ? `/login?redirect=${encodeURIComponent(pathname)}`
        : "/login";
      router.replace(target);
      return;
    }

    if (isRoleBlocked || isUnauthorizedSellerAccess) {
      if (user.role === "seller" && user.sellerStatus === "approved") {
        if (pathname === "/dashboard/user/become-seller") {
          router.replace("/dashboard/seller");
          return;
        }
        if (/^\/dashboard\/user\/orders(\/|$)/.test(pathname)) {
          router.replace(pathname.replace("/dashboard/user/orders", "/dashboard/seller/purchases"));
          return;
        }
      }
      router.replace("/unauthorized");
    }
  }, [
    isLoading,
    isRoleBlocked,
    isUnauthorizedSellerAccess,
    pathname,
    router,
    user,
  ]);

  // Never redirect prematurely while session is hydrating on refresh
  if (isLoading || !user || isRoleBlocked || isUnauthorizedSellerAccess) {
    return <AuthLoadingSkeleton />;
  }

  if (isPendingOrRejectedSeller) {
    const isRejected = user.sellerStatus === "rejected";

    return (
      <section className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-12">
        <Card className="w-full space-y-5 p-8 text-center shadow-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            {isRejected ? (
              <ShieldAlert className="h-7 w-7" />
            ) : (
              <Clock className="h-7 w-7" />
            )}
          </div>

          <div className="space-y-2">
            <Badge variant={isRejected ? "destructive" : "warning"}>
              {isRejected
                ? "Seller Application Rejected"
                : "Pending Admin Approval"}
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {isRejected
                ? "Your seller account was not approved"
                : "Your seller account is under review"}
            </h1>
            <p className="text-sm leading-6 text-muted-foreground">
              {isRejected
                ? "Your seller application was rejected by an administrator. You can continue using Bechedaw.com as a buyer or update your business information and contact support."
                : "Thanks for joining as a seller! An administrator must verify and approve your account before you can create listings or access seller sales tools."}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void refreshSession()}
              className="gap-1.5"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh Status
            </Button>
            <Button asChild variant="secondary" className="gap-1.5">
              <Link href="/dashboard/user/orders">
                <ShoppingCart className="h-4 w-4" />
                My Orders
              </Link>
            </Button>
            <Button asChild className="gap-1.5">
              <Link href="/">
                <Home className="h-4 w-4" />
                Return Home
              </Link>
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  return <>{children}</>;
}
