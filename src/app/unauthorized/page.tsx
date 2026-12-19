"use client";

import Link from "next/link";
import { Home, LayoutDashboard, LogIn, ShieldAlert } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDashboardPathByRole } from "@/lib/format";

export default function UnauthorizedPage() {
  const { user, isLoading } = useAuth();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-muted/20 px-4 py-16">
      <div className="mb-8">
        <BrandLogo />
      </div>

      <Card className="w-full max-w-lg space-y-5 p-8 text-center shadow-md sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <ShieldAlert className="h-7 w-7" />
        </div>

        <div className="space-y-2">
          <Badge variant="destructive" className="font-mono text-xs">
            403 &middot; Unauthorized
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Access Restricted
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            You don&apos;t have permission to view this page. Different areas of
            Bechedaw.com are restricted based on your account role (Buyer,
            Approved Seller, or Admin).
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {!isLoading && user ? (
            <Button asChild className="gap-2">
              <Link href={getDashboardPathByRole(user.role)}>
                <LayoutDashboard className="h-4 w-4" />
                Go to My Dashboard
              </Link>
            </Button>
          ) : (
            <Button asChild className="gap-2">
              <Link href="/login">
                <LogIn className="h-4 w-4" />
                Sign In
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" className="gap-2">
            <Link href="/">
              <Home className="h-4 w-4" />
              Return to Homepage
            </Link>
          </Button>
        </div>
      </Card>
    </main>
  );
}
