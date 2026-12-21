import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { ListingCardSkeleton } from "@/components/shared/ListingCard";
import { ListingsBrowser } from "@/components/listings/ListingsBrowser";

export const metadata: Metadata = {
  title: "Browse Listings",
  description:
    "Search, filter, and sort verified pre-owned electronics, furniture, vehicles, books, fashion, and home appliances on Bechedaw.com.",
  openGraph: {
    title: "Browse Listings | Bechedaw.com",
    description:
      "Search, filter, and sort verified pre-owned electronics, furniture, vehicles, books, fashion, and home appliances on Bechedaw.com.",
  },
};

function BrowseFallback() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <ListingCardSkeleton key={i} />
      ))}
    </div>
  );
}

export default function BrowseListingsPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <Badge variant="info">Verified Marketplace</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Browse Listings
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
          Discover approved pre-owned goods filtered by category, price range,
          condition, and location.
        </p>
      </div>

      <Suspense fallback={<BrowseFallback />}>
        <ListingsBrowser />
      </Suspense>
    </section>
  );
}
