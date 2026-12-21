"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  CreditCard,
  LayoutGrid,
  MapPin,
  Package,
  PackageOpen,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  UserPlus,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ListingCard, ListingCardSkeleton } from "@/components/shared/ListingCard";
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
      "Sign up as a buyer to start discovering deals, or register as a seller for admin verification.",
    icon: UserPlus,
  },
  {
    step: "02",
    title: "List or Browse Items",
    description:
      "Approved sellers publish moderated listings while buyers filter by category, price, condition, and location.",
    icon: Search,
  },
  {
    step: "03",
    title: "Secure Checkout",
    description:
      "Complete payment safely through Stripe with server-side verification and full order tracking.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Receive & Review",
    description:
      "Confirm delivery once your item arrives and leave an honest review to build seller trust.",
    icon: Star,
  },
];

const WHY_CHOOSE_FEATURES = [
  {
    title: "Verified Sellers",
    description:
      "Every seller goes through admin approval before publishing a single product on Bechedaw.com.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Listings",
    description:
      "Listings are reviewed before going live to reduce spam, duplicates, and misleading offers.",
    icon: CheckCircle2,
  },
  {
    title: "Secure Payments",
    description:
      "Online checkout powered by Stripe with server-side verification and duplicate-payment protection.",
    icon: CreditCard,
  },
  {
    title: "Community Reviews",
    description:
      "Only verified buyers with delivered orders can leave one review per purchase — authentic feedback only.",
    icon: Star,
  },
  {
    title: "AI Shopping Assistant",
    description:
      "Chat with Bechedaw Assistant to discover real listings matching your budget, condition, and city.",
    icon: Bot,
  },
];

export function HeroSection() {
  const router = useRouter();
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
        // Keep graceful skeleton/empty chips
      });

    apiFetch<PublicStats>("/analytics/public")
      .then((res) => {
        if (active && res.data) {
          setStats(res.data);
        }
      })
      .catch(() => {
        // Keep skeleton on cold start
      });

    apiFetch<Listing[]>("/listings/featured?limit=4")
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCollageListings(res.data.slice(0, 4));
          setLoadingCollage(false);
        }
      })
      .catch(() => {
        // Keep skeletons visible on cold start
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

  return (
    <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-secondary/80 via-background to-background">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/15 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-18 lg:grid-cols-12 lg:px-8">
        {/* Left: Headline, Center Search Bar, Category Chips & Live Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="space-y-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="gap-1.5 bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground hover:bg-accent">
              <Sparkles className="h-3.5 w-3.5" />
              Verified Pre-Owned Marketplace
            </Badge>
            <span className="font-bangla text-xs font-semibold text-muted-foreground">
              কিনুন ও বেচুন নিশ্চিন্তে
            </span>
          </div>

          <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Buy &amp; sell pre-owned goods with{" "}
            <span className="underline decoration-accent decoration-4 underline-offset-4">
              real trust.
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Discover moderated second-hand electronics, furniture, vehicles,
            books, and more across Bangladesh — backed by admin-approved
            sellers, Stripe checkout, and verified buyer reviews.
          </p>

          {/* Prominent Hero Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="flex max-w-2xl flex-col gap-2 rounded-2xl border border-border bg-card p-2 shadow-md sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search phones, laptops, bikes, furniture..."
                aria-label="Search Bechedaw marketplace"
                className="h-12 border-0 bg-transparent pl-11 text-base shadow-none focus-visible:ring-0"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-11 gap-2 rounded-xl bg-accent px-6 font-semibold text-accent-foreground hover:bg-accent/90"
            >
              <Search className="h-4 w-4" />
              Search Deals
            </Button>
          </form>

          {/* Category Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Popular:
            </span>
            {categories.length === 0 ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-7 w-20 rounded-full" />
              ))
            ) : (
              categories.map((cat) => (
                <Link
                  key={cat._id}
                  href={`/categories/${slugifyCategory(cat.name)}`}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                  {cat.name}
                </Link>
              ))
            )}
          </div>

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

          {/* Live Server Stats */}
          <div className="grid max-w-xl grid-cols-3 gap-4 border-t border-border pt-6">
            <div>
              {stats ? (
                <p className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                  {stats.totalListings}
                </p>
              ) : (
                <Skeleton className="h-8 w-14" />
              )}
              <p className="text-xs text-muted-foreground">Approved Listings</p>
            </div>
            <div>
              {stats ? (
                <p className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                  {stats.totalSellers}
                </p>
              ) : (
                <Skeleton className="h-8 w-14" />
              )}
              <p className="text-xs text-muted-foreground">Verified Sellers</p>
            </div>
            <div>
              {stats ? (
                <p className="font-display text-2xl font-bold text-foreground sm:text-3xl">
                  {stats.completedOrders}
                </p>
              ) : (
                <Skeleton className="h-8 w-14" />
              )}
              <p className="text-xs text-muted-foreground">Completed Orders</p>
            </div>
          </div>
        </motion.div>

        {/* Right: Collage of Real Featured Listing Cards */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
          className="lg:col-span-5"
        >
          <div className="grid grid-cols-2 gap-3.5">
            {loadingCollage ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="overflow-hidden border-border">
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-1.5 p-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </Card>
              ))
            ) : collageListings.length > 0 ? (
              collageListings.map((item) => (
                <Link
                  key={item._id}
                  href={`/listings/${item._id}`}
                  className="group block h-full"
                >
                  <Card className="flex h-full flex-col overflow-hidden border-border/80 bg-card shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                      {item.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <Package className="h-8 w-8 opacity-40" />
                        </div>
                      )}
                      <span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-accent-foreground shadow-xs">
                        {formatConditionLabel(item.condition)}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-1 p-3">
                      <p className="line-clamp-1 text-xs font-semibold text-foreground group-hover:text-primary">
                        {item.title}
                      </p>
                      <p className="text-sm font-bold text-primary">
                        {formatBDT(item.price)}
                      </p>
                      <p className="mt-auto flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                        <MapPin className="h-3 w-3 shrink-0 text-accent" />
                        {item.location}
                      </p>
                    </div>
                  </Card>
                </Link>
              ))
            ) : (
              Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="overflow-hidden border-border">
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-1.5 p-3">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                </Card>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export function MarketplaceHomeDynamic() {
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
        // Keep skeleton state on cold start
      }

      try {
        const res = await apiFetch<Listing[]>("/listings/featured?limit=8");
        if (active && Array.isArray(res.data)) {
          setFeaturedListings(res.data);
          setLoadingListings(false);
        }
      } catch {
        // Keep skeleton state on cold start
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
          <div className="space-y-1.5">
            <Badge className="bg-accent text-accent-foreground hover:bg-accent">
              Curated Picks
            </Badge>
            <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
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
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={sectionViewport}
            transition={{ duration: 0.4 }}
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
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <PackageOpen className="h-6 w-6" />
            </span>
            <h3 className="text-base font-semibold text-foreground">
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

      {/* Popular Categories */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="space-y-1.5">
              <Badge variant="outline">Explore</Badge>
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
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
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                  <div className="p-3">
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                </Card>
              ))}
            </div>
          ) : categories.length > 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={sectionViewport}
              transition={{ duration: 0.4 }}
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"
            >
              {categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat._id}
                  href={`/categories/${slugifyCategory(cat.name)}`}
                  className="group block h-full"
                >
                  <Card className="flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
                    <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cat.image}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 items-center justify-between gap-2 p-3">
                      <span className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                        {cat.name}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                  </Card>
                </Link>
              ))}
            </motion.div>
          ) : (
            <Card className="flex flex-col items-center justify-center gap-2 border-dashed px-6 py-10 text-center">
              <LayoutGrid className="h-6 w-6 text-muted-foreground" />
              <p className="text-sm font-medium text-foreground">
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
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto mb-10 max-w-2xl space-y-2 text-center">
        <Badge variant="outline">Simple Process</Badge>
        <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          How Bechedaw.com Works
        </h2>
        <p className="text-sm text-muted-foreground sm:text-base">
          From account signup to verified delivery review in four straightforward
          steps.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={sectionViewport}
        transition={{ duration: 0.4 }}
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        {HOW_IT_WORKS_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.step}
              className="flex h-full flex-col gap-3 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-mono text-xs font-bold text-accent">
                  {item.step}
                </span>
              </div>
              <h3 className="text-base font-semibold text-foreground">
                {item.title}
              </h3>
              <p className="text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </Card>
          );
        })}
      </motion.div>
    </section>
  );
}

export function WhyChooseSection() {
  return (
    <section className="border-t border-border bg-secondary/30">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-2 text-center">
          <Badge variant="outline">Built for Safety</Badge>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Why Choose Bechedaw.com?
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Every layer of the marketplace is designed to protect buyers and
            reward trustworthy sellers.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={sectionViewport}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {WHY_CHOOSE_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="flex h-full flex-col gap-3 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/20 text-foreground">
                  <Icon className="h-5 w-5 text-primary" />
                </span>
                <h3 className="text-base font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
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
    <section className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl space-y-2 text-center">
          <Badge className="bg-accent text-accent-foreground hover:bg-accent">
            Verified Buyer Feedback
          </Badge>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            What Our Community Says
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Real reviews submitted after delivered orders on Bechedaw.com.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={sectionViewport}
          transition={{ duration: 0.4 }}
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
                className="flex h-full flex-col gap-4 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={
                        i < item.rating
                          ? "h-4 w-4 fill-accent text-accent"
                          : "h-4 w-4 text-muted-foreground/30"
                      }
                    />
                  ))}
                </div>

                <p className="flex-1 text-sm leading-6 text-foreground">
                  &ldquo;{item.comment}&rdquo;
                </p>

                <div className="flex items-center gap-3 border-t border-border pt-4">
                  {avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatar}
                      alt={name}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {name}
                    </p>
                    {item.listing?.title && item.listing._id ? (
                      <Link
                        href={`/listings/${item.listing._id}`}
                        className="line-clamp-1 text-xs text-muted-foreground hover:text-primary"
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
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={sectionViewport}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary px-6 py-12 text-primary-foreground shadow-lg sm:px-12 sm:py-16"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/20 blur-2xl" />
        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <Badge className="bg-accent text-accent-foreground hover:bg-accent">
              Turn Unused Items Into Cash
            </Badge>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Ready to sell on a marketplace buyers actually trust?
            </h2>
            <p className="text-sm leading-6 text-primary-foreground/85 sm:text-base">
              Apply for a verified seller account in minutes. Once approved,
              publish listings, manage incoming orders, and track sales revenue
              from your dedicated Seller Dashboard.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              className="gap-2 bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
            >
              <Link href="/become-seller">
                Become a Seller
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/listings">Browse Deals</Link>
            </Button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
