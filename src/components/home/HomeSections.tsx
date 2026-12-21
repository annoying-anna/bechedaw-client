"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Armchair,
  ArrowRight,
  BookOpen,
  Bot,
  Car,
  CheckCircle2,
  CreditCard,
  LayoutGrid,
  MapPin,
  Package,
  PackageOpen,
  Search,
  ShieldCheck,
  Shirt,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Tag,
  Tv,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ListingCard,
  ListingCardSkeleton,
} from "@/components/shared/ListingCard";
import { formatBDT, formatConditionLabel, slugifyCategory } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Category, Listing } from "@/types";

const sectionViewport = { once: true, amount: 0.15 } as const;

interface PublicStats {
  totalListings: number;
  totalSellers: number;
  completedOrders: number;
}

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Create Your Account",
    description:
      "Sign up as a buyer to discover local deals, or apply as a seller for admin verification.",
    icon: UserPlus,
    accent: "bg-sunflower text-ink",
  },
  {
    step: "02",
    title: "List or Browse Items",
    description:
      "Approved sellers publish moderated listings while buyers filter by category, price, and city.",
    icon: Search,
    accent: "bg-sky text-ink",
  },
  {
    step: "03",
    title: "Secure Checkout",
    description:
      "Pay safely through Stripe with server-side verification and full order tracking.",
    icon: CreditCard,
    accent: "bg-tomato text-ink",
  },
  {
    step: "04",
    title: "Receive & Review",
    description:
      "Confirm delivery once your item arrives and leave an honest review to build seller trust.",
    icon: Star,
    accent: "bg-leaf text-paper",
  },
];

const WHY_CHOOSE_FEATURES = [
  {
    title: "Verified Sellers",
    description:
      "Every seller goes through admin approval before publishing a single product on Bechedaw.com.",
    icon: ShieldCheck,
    bg: "bg-sunflower text-ink",
    tilt: "-rotate-1",
  },
  {
    title: "Moderated Listings",
    description:
      "Listings are reviewed before going live to reduce spam, duplicates, and misleading offers.",
    icon: CheckCircle2,
    bg: "bg-sky text-ink",
    tilt: "rotate-1",
  },
  {
    title: "Secure Payments",
    description:
      "Online checkout powered by Stripe with server-side verification and duplicate-payment protection.",
    icon: CreditCard,
    bg: "bg-tomato text-ink",
    tilt: "-rotate-1",
  },
  {
    title: "Community Reviews",
    description:
      "Only verified buyers with delivered orders can leave one review per purchase — authentic feedback only.",
    icon: Star,
    bg: "bg-leaf text-paper",
    tilt: "rotate-1",
  },
  {
    title: "AI Shopping Assistant",
    description:
      "Chat with Bechedaw Assistant to discover real listings matching your budget, condition, and city.",
    icon: Bot,
    bg: "bg-paper text-ink",
    tilt: "-rotate-1",
  },
];

const CATEGORY_TILE_TONES = [
  "bg-sunflower text-ink",
  "bg-sky text-ink",
  "bg-tomato text-ink",
  "bg-leaf text-paper",
  "bg-paper text-ink",
  "bg-sunflower text-ink",
];

function getCategoryIcon(name: string): LucideIcon {
  const lower = name.toLowerCase();
  if (lower.includes("electron") || lower.includes("phone")) return Smartphone;
  if (lower.includes("furnit") || lower.includes("home")) return Armchair;
  if (lower.includes("vehic") || lower.includes("car") || lower.includes("bike"))
    return Car;
  if (lower.includes("book")) return BookOpen;
  if (lower.includes("fashion") || lower.includes("cloth")) return Shirt;
  if (lower.includes("appliance")) return Tv;
  return Tag;
}

export function HeroSection() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [collageListings, setCollageListings] = useState<Listing[]>([]);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [loadingCollage, setLoadingCollage] = useState(true);

  useEffect(() => {
    let active = true;

    apiFetch<Category[]>("/categories")
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCategories(res.data.slice(0, 6));
        }
      })
      .catch(() => {
        // Keep graceful empty chips
      });

    apiFetch<PublicStats>("/analytics/public")
      .then((res) => {
        if (active && res.data) {
          setStats(res.data);
        }
      })
      .catch(() => {
        // Hide stats if unavailable
      });

    apiFetch<Listing[]>("/listings/featured?limit=4")
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCollageListings(res.data.slice(0, 3));
        }
      })
      .catch(() => {
        // Fallback to illustrated stickers
      })
      .finally(() => {
        if (active) setLoadingCollage(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      router.push(`/listings?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/listings");
    }
  };

  const tickerItems =
    collageListings.length > 0
      ? collageListings.map(
          (item) => `Just listed: ${item.title} (${formatBDT(item.price)})`
        )
      : categories.length > 0
        ? categories.map((cat) => `Explore ${cat.name} deals on Bechedaw`)
        : [
            "Verified Pre-Owned Electronics",
            "Quality Furniture & Home Goods",
            "Trusted Community Sellers",
            "Stripe Protected Checkout",
          ];

  const collageRotations = ["-rotate-2", "rotate-2", "-rotate-1"];

  return (
    <>
      <section className="relative overflow-hidden border-b-2 border-ink bg-paper">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8">
          {/* Left: Giant Headline, Search Bar, Category Chips & Live Stats */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="space-y-6 lg:col-span-7"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant="warning" className="gap-1.5 px-3 py-1 text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Sell It • Buy Smart
              </Badge>
              <span className="font-bangla rounded-[12px] border-2 border-ink bg-sky px-3 py-1 text-xs font-bold text-ink shadow-[2px_2px_0px_#14110F]">
                কিনুন ও বেচুন নিশ্চিন্তে
              </span>
            </div>

            <div className="space-y-2">
              <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Bechedaw{" "}
                <span className="font-bangla text-tomato">— বেচেদাও</span>
              </h1>
              <p className="font-display text-lg font-bold text-ink/90 sm:text-xl">
                &ldquo;Sell it&rdquo; in Bangladesh&apos;s community bazaar for{" "}
                <span className="inline-block rounded-[8px] border-2 border-ink bg-sunflower px-2 py-0.5 text-ink">
                  trusted pre-owned goods.
                </span>
              </p>
            </div>

            <p className="max-w-2xl text-base leading-7 text-muted-foreground">
              Discover moderated second-hand electronics, furniture, vehicles,
              books, and more — backed by admin-approved sellers, Stripe
              checkout, and verified buyer reviews.
            </p>

            {/* Giant Center Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="flex max-w-2xl flex-col gap-2.5 rounded-[12px] border-2 border-ink bg-card p-2.5 shadow-[6px_6px_0px_#14110F] sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-ink" />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search phones, laptops, bikes, furniture..."
                  aria-label="Search Bechedaw marketplace"
                  className="h-12 border-0 bg-transparent pl-11 text-base shadow-none focus-visible:ring-0 focus-visible:shadow-none"
                />
              </div>
              <Button
                type="submit"
                variant="secondary"
                size="lg"
                className="h-11 gap-2 px-6"
              >
                <Search className="h-4 w-4" />
                Search Deals
              </Button>
            </form>

            {/* Quick Category Chips */}
            {categories.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-ink">
                  Quick Picks:
                </span>
                {categories.map((cat, idx) => (
                  <Link
                    key={cat._id}
                    href={`/categories/${slugifyCategory(cat.name)}`}
                    className={`rounded-[12px] border-2 border-ink px-3 py-1 text-xs font-bold shadow-[2px_2px_0px_#14110F] transition-transform hover:-translate-y-0.5 ${
                      CATEGORY_TILE_TONES[idx % CATEGORY_TILE_TONES.length]
                    }`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg" className="gap-2">
                <Link href="/register?role=seller">
                  <Store className="h-4 w-4" />
                  Start Selling
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="gap-2">
                <Link href="/listings">
                  Explore Listings
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* Live Server Stats (shown only when available from API) */}
            {stats && (
              <div className="grid max-w-xl grid-cols-3 gap-4 border-t-2 border-ink/20 pt-5">
                <div className="rounded-[12px] border-2 border-ink bg-card px-3 py-2.5 shadow-[3px_3px_0px_#14110F]">
                  <p className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                    {stats.totalListings}
                  </p>
                  <p className="text-xs font-semibold text-muted-foreground">
                    Approved Listings
                  </p>
                </div>
                <div className="rounded-[12px] border-2 border-ink bg-sunflower px-3 py-2.5 shadow-[3px_3px_0px_#14110F]">
                  <p className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                    {stats.totalSellers}
                  </p>
                  <p className="text-xs font-semibold text-ink/80">
                    Verified Sellers
                  </p>
                </div>
                <div className="rounded-[12px] border-2 border-ink bg-sky px-3 py-2.5 shadow-[3px_3px_0px_#14110F]">
                  <p className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                    {stats.completedOrders}
                  </p>
                  <p className="text-xs font-semibold text-ink/80">
                    Completed Orders
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Right: Tilted Collage of 3 Real Featured Listing Cards */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
            className="lg:col-span-5"
          >
            {loadingCollage ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Card
                    key={i}
                    className={`overflow-hidden ${i === 2 ? "sm:col-span-2 sm:mx-auto sm:w-2/3" : ""}`}
                  >
                    <Skeleton className="aspect-[4/3] w-full rounded-none border-0" />
                    <div className="space-y-1.5 p-3">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                  </Card>
                ))}
              </div>
            ) : collageListings.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {collageListings.map((item, idx) => (
                  <Link
                    key={item._id}
                    href={`/listings/${item._id}`}
                    className={`group block transition-transform duration-200 hover:z-10 hover:rotate-0 hover:-translate-y-1 ${
                      collageRotations[idx % collageRotations.length]
                    } ${idx === 2 ? "sm:col-span-2 sm:mx-auto sm:w-3/4" : ""}`}
                  >
                    <Card className="flex h-full flex-col overflow-hidden bg-card">
                      <div className="relative aspect-[4/3] w-full overflow-hidden border-b-2 border-ink bg-muted">
                        {item.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.images[0]}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <Package className="h-8 w-8" />
                          </div>
                        )}
                        <Badge
                          variant="warning"
                          className="absolute left-2.5 top-2.5 text-[10px]"
                        >
                          {formatConditionLabel(item.condition)}
                        </Badge>
                      </div>
                      <div className="flex flex-1 flex-col gap-1 p-3">
                        <p className="line-clamp-1 font-display text-sm font-bold text-ink group-hover:text-tomato">
                          {item.title}
                        </p>
                        <p className="font-display text-base font-extrabold text-ink">
                          {formatBDT(item.price)}
                        </p>
                        <p className="mt-auto flex items-center gap-1 truncate text-xs font-medium text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-tomato" />
                          {item.location}
                        </p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              /* Fallback Illustrated Sticker Shapes */
              <div className="grid grid-cols-2 gap-4">
                <Card className="-rotate-2 bg-sunflower p-5 text-ink">
                  <Smartphone className="mb-3 h-8 w-8" />
                  <p className="font-display text-lg font-extrabold">
                    Verified Tech
                  </p>
                  <p className="text-xs font-semibold text-ink/80">
                    Inspected phones &amp; laptops
                  </p>
                </Card>
                <Card className="rotate-2 bg-sky p-5 text-ink">
                  <ShieldCheck className="mb-3 h-8 w-8" />
                  <p className="font-display text-lg font-extrabold">
                    Stripe Safe
                  </p>
                  <p className="text-xs font-semibold text-ink/80">
                    Protected buyer checkout
                  </p>
                </Card>
                <Card className="col-span-2 -rotate-1 bg-tomato p-5 text-ink">
                  <Store className="mb-2 h-8 w-8" />
                  <p className="font-display text-lg font-extrabold">
                    Community Sellers Across Bangladesh
                  </p>
                  <p className="text-xs font-semibold text-ink/90">
                    Dhaka • Chattogram • Sylhet • Rajshahi • Khulna
                  </p>
                </Card>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Marquee Ticker Strip */}
      <div className="overflow-hidden border-b-2 border-ink bg-ink py-2.5 text-paper">
        <motion.div
          animate={prefersReducedMotion ? undefined : { x: ["0%", "-50%"] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { repeat: Infinity, duration: 28, ease: "linear" }
          }
          className="flex w-max items-center gap-8 whitespace-nowrap text-xs font-bold uppercase tracking-wider"
        >
          {[...tickerItems, ...tickerItems].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-sunflower" />
              <span>{text}</span>
            </span>
          ))}
        </motion.div>
      </div>
    </>
  );
}

export function MarketplaceHomeDynamic() {
  const prefersReducedMotion = useReducedMotion();
  const [featuredListings, setFeaturedListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      try {
        const res = await apiFetch<Category[]>("/categories");
        if (active && Array.isArray(res.data)) {
          setCategories(res.data);
          setLoadingCategories(false);
        }
      } catch {
        if (active) setLoadingCategories(false);
      }

      try {
        const res = await apiFetch<Listing[]>("/listings/featured?limit=8");
        if (active && Array.isArray(res.data)) {
          setFeaturedListings(res.data);
          setLoadingListings(false);
        }
      } catch {
        if (active) setLoadingListings(false);
      }
    }

    void loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const categoryNameById = new Map<string, string>();
  for (const cat of categories) {
    categoryNameById.set(cat._id, cat.name);
  }

  return (
    <>
      {/* Featured Listings */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <Badge variant="warning">Curated Picks</Badge>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Featured Listings
            </h2>
            <p className="text-sm text-muted-foreground">
              Hand-picked, approved pre-owned deals from verified sellers across
              Bangladesh.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="w-fit gap-1.5">
            <Link href="/listings">
              View All Listings
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {loadingListings ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : featuredListings.length > 0 ? (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={sectionViewport}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {featuredListings.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                categoryName={categoryNameById.get(listing.categoryId)}
              />
            ))}
          </motion.div>
        ) : (
          <Card className="flex flex-col items-center justify-center gap-3 border-dashed px-6 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-[12px] border-2 border-ink bg-sunflower text-ink">
              <PackageOpen className="h-6 w-6" />
            </span>
            <h3 className="font-display text-base font-bold text-ink">
              No featured listings yet
            </h3>
            <p className="max-w-md text-sm text-muted-foreground">
              Approved featured listings will appear here automatically. Browse
              all items or list something today.
            </p>
            <div className="flex gap-2 pt-2">
              <Button asChild size="sm" variant="outline">
                <Link href="/listings">Explore Listings</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register?role=seller">Start Selling</Link>
              </Button>
            </div>
          </Card>
        )}
      </section>

      {/* Popular Categories as Big Colored Tiles */}
      <section className="border-y-2 border-ink bg-muted">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-2">
              <Badge variant="info">Departments</Badge>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Popular Categories
              </h2>
              <p className="text-sm text-muted-foreground">
                Jump directly into the most active pre-owned departments.
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-fit gap-1.5"
            >
              <Link href="/categories">
                All Categories
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          {loadingCategories ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="p-5">
                  <Skeleton className="mb-4 h-10 w-10" />
                  <Skeleton className="h-4 w-2/3" />
                </Card>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={sectionViewport}
              transition={{ duration: 0.35 }}
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
            >
              {categories.slice(0, 6).map((cat, idx) => {
                const Icon = getCategoryIcon(cat.name);
                const tone =
                  CATEGORY_TILE_TONES[idx % CATEGORY_TILE_TONES.length];
                return (
                  <Link
                    key={cat._id}
                    href={`/categories/${slugifyCategory(cat.name)}`}
                    className="group block h-full"
                  >
                    <Card
                      className={`flex h-full flex-col justify-between gap-4 p-5 transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#14110F] ${tone}`}
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-[12px] border-2 border-ink bg-paper text-ink shadow-[2px_2px_0px_#14110F]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-display text-sm font-extrabold">
                          {cat.name}
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </motion.div>
          ) : (
            <Card className="flex flex-col items-center justify-center gap-2 border-dashed px-6 py-10 text-center">
              <LayoutGrid className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm font-semibold text-ink">
                Categories will appear here once seeded
              </p>
            </Card>
          )}
        </div>
      </section>
    </>
  );
}

export function HowItWorksSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto mb-12 max-w-2xl space-y-2 text-center">
        <Badge variant="outline">Simple Process</Badge>
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          How Bechedaw.com Works
        </h2>
        <p className="text-sm text-muted-foreground sm:text-base">
          From account signup to verified delivery review in four straightforward
          steps.
        </p>
      </div>

      <div className="relative">
        {/* Connecting dashed line on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-12 right-12 top-12 hidden border-t-2 border-dashed border-ink lg:block"
        />
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={sectionViewport}
          transition={{ duration: 0.35 }}
          className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {HOW_IT_WORKS_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <Card
                key={item.step}
                className="flex h-full flex-col gap-3 p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#14110F]"
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-[12px] border-2 border-ink shadow-[3px_3px_0px_#14110F] ${item.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="inline-flex h-8 w-8 -rotate-3 items-center justify-center rounded-[10px] border-2 border-dashed border-ink bg-paper font-display text-xs font-extrabold text-ink">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display text-base font-extrabold text-ink">
                  {item.title}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

export function WhyChooseSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="border-t-2 border-ink bg-muted">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-2 text-center">
          <Badge variant="success">Built for Safety</Badge>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Why Choose Bechedaw.com?
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Every layer of the marketplace is designed to protect buyers and
            reward trustworthy sellers.
          </p>
        </div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={sectionViewport}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5"
        >
          {WHY_CHOOSE_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className={`flex h-full flex-col gap-3 p-5 transition-all duration-200 hover:rotate-0 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#14110F] ${feature.bg} ${feature.tilt}`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border-2 border-ink bg-paper text-ink shadow-[2px_2px_0px_#14110F]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-display text-base font-extrabold">
                  {feature.title}
                </h3>
                <p className="text-xs leading-5 opacity-90">
                  {feature.description}
                </p>
              </Card>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

interface TestimonialItem {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: { _id?: string; name?: string; profileImage?: string };
  listing?: { _id?: string; title?: string; image?: string };
}

export function TestimonialsSection() {
  const prefersReducedMotion = useReducedMotion();
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);

  useEffect(() => {
    let active = true;
    apiFetch<TestimonialItem[]>("/reviews/testimonials?limit=6")
      .then((res) => {
        if (!active || !Array.isArray(res.data)) return;
        setTestimonials(res.data);
      })
      .catch(() => {
        // Hide gracefully when empty or unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="border-t-2 border-ink bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-2 text-center">
          <Badge variant="warning">Verified Buyer Feedback</Badge>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            What Our Community Says
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Real reviews submitted after delivered orders on Bechedaw.com.
          </p>
        </div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={sectionViewport}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {testimonials.map((item) => {
            const name = item.reviewer?.name || "Verified Buyer";
            const avatar = item.reviewer?.profileImage;
            const initials = name
              .split(" ")
              .map((p) => p[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <Card
                key={item._id}
                className="flex h-full flex-col gap-4 p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#14110F]"
              >
                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={
                        i < item.rating
                          ? "h-4 w-4 fill-sunflower text-ink"
                          : "h-4 w-4 text-muted-foreground/40"
                      }
                    />
                  ))}
                </div>

                <p className="flex-1 text-sm leading-6 text-ink">
                  &ldquo;{item.comment}&rdquo;
                </p>

                <div className="flex items-center gap-3 border-t-2 border-ink/15 pt-4">
                  {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatar}
                      alt={name}
                      className="h-9 w-9 rounded-[10px] border-2 border-ink object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border-2 border-ink bg-sunflower text-xs font-extrabold text-ink">
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-ink">
                      {name}
                    </p>
                    {item.listing?.title && item.listing._id ? (
                      <Link
                        href={`/listings/${item.listing._id}`}
                        className="line-clamp-1 text-xs font-medium text-muted-foreground hover:text-tomato"
                      >
                        Purchased: {item.listing.title}
                      </Link>
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        Verified Purchase
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

export function SellerCtaSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="border-t-2 border-ink bg-sunflower text-ink">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={sectionViewport}
        transition={{ duration: 0.4 }}
        className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 sm:py-16 lg:flex-row lg:items-center lg:px-8"
      >
        <div className="max-w-2xl space-y-3">
          <Badge variant="outline" className="bg-paper text-ink">
            Turn Unused Items Into Cash
          </Badge>
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Ready to sell on a bazaar buyers actually trust?
          </h2>
          <p className="text-sm leading-6 text-ink/85 sm:text-base">
            Apply for a verified seller account in minutes. Once approved,
            publish listings, manage incoming orders, and track sales revenue
            from your dedicated Seller Dashboard.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" className="gap-2">
            <Link href="/become-seller">
              Become a Seller
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="bg-paper">
            <Link href="/listings">Browse Deals</Link>
          </Button>
        </div>
      </motion.div>
    </section>
  );
}
