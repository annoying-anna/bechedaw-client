"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Settings,
  ShoppingCart,
  Tag,
  User as UserIcon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  getDashboardPathByRole,
  getOrdersPathByRole,
  getProfilePathByRole,
  slugifyCategory,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/services/api";
import type { Category } from "@/types";
import { BrandLogo } from "./BrandLogo";
import { NotificationBell } from "./NotificationBell";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const CHIP_TONES = [
  "bg-sunflower text-ink",
  "bg-sky text-ink",
  "bg-tomato text-ink",
  "bg-leaf text-paper",
  "bg-paper text-ink",
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();

  const [searchTerm, setSearchTerm] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    apiFetch<Category[]>("/categories")
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // Non-blocking fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/listings?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/listings");
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    toast.success("Logged out successfully");
    router.push("/");
  };

  const avatarUrl = user?.profileImage || user?.image || "";
  const initials = (user?.name || user?.email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-ink bg-paper">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 lg:flex">
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-[12px] border-2 px-3 py-1.5 text-sm font-bold transition-all",
                  isActive
                    ? "border-ink bg-sunflower text-ink shadow-[2px_2px_0px_#14110F]"
                    : "border-transparent text-ink hover:border-ink hover:bg-muted"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Search + Auth */}
        <div className="hidden items-center gap-3 md:flex">
          <form onSubmit={handleSearch} className="relative w-52 lg:w-60">
            <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink" />
            <Input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              aria-label="Search listings"
              className="h-9 pl-9 pr-3 text-sm"
            />
          </form>

          {isLoading ? (
            <div className="h-9 w-24 animate-pulse rounded-[12px] border-2 border-ink/30 bg-muted" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <NotificationBell />
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 rounded-[12px] border-2 border-ink bg-card py-1 pl-1 pr-2.5 text-sm font-bold text-ink shadow-[3px_3px_0px_#14110F] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#14110F]"
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                >
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={user.name}
                      className="h-7 w-7 rounded-[8px] border border-ink object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-ink bg-sunflower text-xs font-extrabold text-ink">
                      {initials}
                    </span>
                  )}
                  <span className="max-w-[96px] truncate text-ink">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-ink" />
                </button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.98 }}
                      transition={{ duration: 0.14 }}
                      role="menu"
                      className="absolute right-0 mt-2 w-56 overflow-hidden rounded-[12px] border-2 border-ink bg-card p-1.5 text-ink shadow-[4px_4px_0px_#14110F]"
                    >
                      <div className="border-b-2 border-ink/20 px-3 py-2">
                        <p className="truncate text-sm font-bold">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                      <div className="mt-1 space-y-0.5">
                        <Link
                          href={getDashboardPathByRole(user.role)}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-semibold transition-colors hover:bg-sunflower/40"
                        >
                          <LayoutDashboard className="h-4 w-4 text-tomato" />
                          Dashboard
                        </Link>
                        {user.role === "seller" && (
                          <Link
                            href="/dashboard/seller/listings"
                            onClick={() => setMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-semibold transition-colors hover:bg-sunflower/40"
                          >
                            <Package className="h-4 w-4 text-tomato" />
                            My Listings
                          </Link>
                        )}
                        <Link
                          href={getOrdersPathByRole(user.role)}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-semibold transition-colors hover:bg-sunflower/40"
                        >
                          <ShoppingCart className="h-4 w-4 text-tomato" />
                          My Orders
                        </Link>
                        <Link
                          href={getProfilePathByRole(user.role)}
                          onClick={() => setMenuOpen(false)}
                          className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-semibold transition-colors hover:bg-sunflower/40"
                        >
                          <Settings className="h-4 w-4 text-tomato" />
                          Profile Settings
                        </Link>
                      </div>
                      <div className="mt-1 border-t-2 border-ink/20 pt-1">
                        <button
                          type="button"
                          onClick={() => void handleLogout()}
                          className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-sm font-bold text-tomato transition-colors hover:bg-tomato/15"
                        >
                          <LogOut className="h-4 w-4" />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Button asChild variant="outline" size="sm">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-[12px] border-2 border-ink bg-card text-ink shadow-[3px_3px_0px_#14110F] transition-all active:translate-x-0.5 active:translate-y-0.5 active:shadow-none lg:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Horizontal Category Strip */}
      {categories.length > 0 && (
        <div className="border-t-2 border-ink bg-muted">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 text-xs sm:px-6 lg:px-8">
            <span className="inline-flex shrink-0 items-center gap-1 font-display font-extrabold uppercase tracking-wider text-ink">
              <Tag className="h-3.5 w-3.5 text-tomato" />
              Categories:
            </span>
            <Link
              href="/listings"
              className={cn(
                "shrink-0 rounded-[10px] border-2 border-ink px-3 py-1 font-bold transition-all hover:-translate-y-0.5",
                pathname === "/listings"
                  ? "bg-ink text-paper shadow-[2px_2px_0px_#FFB703]"
                  : "bg-paper text-ink shadow-[2px_2px_0px_#14110F]"
              )}
            >
              All Items
            </Link>
            {categories.map((cat, idx) => {
              const slug = slugifyCategory(cat.name);
              const href = `/categories/${slug}`;
              const active = pathname === href;
              const tone = CHIP_TONES[idx % CHIP_TONES.length];
              return (
                <Link
                  key={cat._id}
                  href={href}
                  className={cn(
                    "shrink-0 rounded-[10px] border-2 border-ink px-3 py-1 font-bold transition-all hover:-translate-y-0.5",
                    active
                      ? "bg-ink text-paper shadow-[2px_2px_0px_#FFB703]"
                      : cn(tone, "shadow-[2px_2px_0px_#14110F]")
                  )}
                >
                  {cat.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t-2 border-ink bg-paper lg:hidden"
          >
            <div className="space-y-4 px-4 py-4">
              <form onSubmit={handleSearch} className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-ink" />
                <Input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search products..."
                  className="pl-9"
                />
              </form>

              <nav className="flex flex-col gap-1.5">
                {NAV_LINKS.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "rounded-[12px] border-2 px-3 py-2 text-sm font-bold",
                        isActive
                          ? "border-ink bg-sunflower text-ink shadow-[2px_2px_0px_#14110F]"
                          : "border-transparent text-ink hover:border-ink hover:bg-muted"
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="border-t-2 border-ink/20 pt-3">
                {user ? (
                  <div className="space-y-1">
                    <div className="mb-2 flex items-center gap-2.5 px-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border-2 border-ink bg-sunflower text-ink">
                        <UserIcon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <Link
                      href={getDashboardPathByRole(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-semibold hover:bg-sunflower/40"
                    >
                      <LayoutDashboard className="h-4 w-4 text-tomato" />
                      Dashboard
                    </Link>
                    {user.role === "seller" && (
                      <Link
                        href="/dashboard/seller/listings"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-semibold hover:bg-sunflower/40"
                      >
                        <Package className="h-4 w-4 text-tomato" />
                        My Listings
                      </Link>
                    )}
                    <Link
                      href={getOrdersPathByRole(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-semibold hover:bg-sunflower/40"
                    >
                      <ShoppingCart className="h-4 w-4 text-tomato" />
                      My Orders
                    </Link>
                    <Link
                      href={getProfilePathByRole(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-semibold hover:bg-sunflower/40"
                    >
                      <Settings className="h-4 w-4 text-tomato" />
                      Profile Settings
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-sm font-bold text-tomato hover:bg-tomato/15"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Button asChild variant="outline">
                      <Link href="/login" onClick={() => setMobileOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link
                        href="/register"
                        onClick={() => setMobileOpen(false)}
                      >
                        Register
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
