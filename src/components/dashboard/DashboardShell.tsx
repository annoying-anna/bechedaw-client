"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  CreditCard,
  FolderTree,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { NotificationBell } from "@/components/shared/NotificationBell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type DashboardIconKey =
  | "overview"
  | "orders"
  | "wishlist"
  | "payments"
  | "reviews"
  | "seller"
  | "profile"
  | "listings"
  | "create"
  | "sales"
  | "purchases"
  | "users"
  | "sellers"
  | "categories";

const ICON_MAP = {
  overview: LayoutDashboard,
  orders: ShoppingCart,
  wishlist: Heart,
  payments: CreditCard,
  reviews: Star,
  seller: Store,
  profile: Settings,
  listings: Package,
  create: PlusCircle,
  sales: ShoppingBag,
  purchases: ShoppingCart,
  users: Users,
  sellers: UserCheck,
  categories: FolderTree,
};

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: DashboardIconKey;
  exact?: boolean;
}

interface DashboardShellProps {
  roleLabel: string;
  basePath: string;
  navItems: DashboardNavItem[];
  children: ReactNode;
}

export function DashboardShell({
  roleLabel,
  basePath,
  navItems,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = async () => {
    setDrawerOpen(false);
    await logout();
    toast.success("Logged out successfully");
    router.push("/");
  };

  const avatarUrl = user?.profileImage || user?.image || "";
  const initials = (user?.name || user?.email || "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderNav = (onNavigate?: () => void) => (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {navItems.map((item) => {
        const Icon = ICON_MAP[item.icon];
        const isActive = item.exact
          ? pathname === item.href
          : item.href === basePath
            ? pathname === item.href
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full bg-muted/20">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-card lg:flex print:hidden">
        <div className="flex h-16 items-center border-b border-border px-4">
          <BrandLogo />
        </div>
        <div className="border-b border-border px-4 py-3">
          <Badge variant="info" className="text-[11px]">
            {roleLabel}
          </Badge>
        </div>
        {renderNav()}
        <div className="space-y-1 border-t border-border p-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Marketplace
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/50 lg:hidden print:hidden"
          role="dialog"
          aria-modal="true"
        >
          <aside className="flex h-full w-72 max-w-[85vw] flex-col bg-card shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-4">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close sidebar"
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-border px-4 py-3">
              <Badge variant="info" className="text-[11px]">
                {roleLabel}
              </Badge>
            </div>
            {renderNav(() => setDrawerOpen(false))}
            <div className="space-y-1 border-t border-border p-3">
              <Link
                href="/"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Marketplace
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </aside>
          <button
            type="button"
            aria-label="Close overlay"
            className="flex-1"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6 print:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open sidebar menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-foreground hover:bg-muted lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-foreground">
                {roleLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden gap-1.5 sm:inline-flex"
            >
              <Link href="/listings">Browse Listings</Link>
            </Button>

            <NotificationBell />

            <div className="flex items-center gap-2.5 rounded-full border border-border bg-background py-1 pl-1 pr-3">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={user?.name || "User"}
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {initials}
                </span>
              )}
              <div className="hidden leading-tight sm:block">
                <p className="max-w-[140px] truncate text-xs font-semibold text-foreground">
                  {user?.name || "Account"}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {user?.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
