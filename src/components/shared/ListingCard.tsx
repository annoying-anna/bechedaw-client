"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MapPin, Package } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import type { Listing, ListingCondition } from "@/types";

interface ListingCardProps {
  listing: Listing;
  categoryName?: string;
}

function getConditionVariant(
  condition: ListingCondition
): "success" | "info" | "warning" | "secondary" {
  switch (condition) {
    case "new":
      return "success";
    case "like-new":
      return "info";
    case "refurbished":
      return "warning";
    case "used":
    default:
      return "secondary";
  }
}

export function ListingCard({ listing, categoryName }: ListingCardProps) {
  const [imgError, setImgError] = useState(false);
  const coverImage = listing.images?.[0];

  return (
    <Card className="group flex h-full flex-col overflow-hidden bg-card transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#14110F]">
      <Link
        href={`/listings/${listing._id}`}
        className="relative block aspect-[4/3] w-full overflow-hidden border-b-2 border-ink bg-muted"
      >
        {coverImage && !imgError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImage}
            alt={listing.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
            <Package className="h-10 w-10 opacity-50" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant={getConditionVariant(listing.condition)}>
            {formatConditionLabel(listing.condition)}
          </Badge>
          {listing.isFeatured && <Badge variant="warning">Featured</Badge>}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="outline"
            className="max-w-[55%] rotate-0 truncate text-[11px]"
          >
            {categoryName || "Marketplace"}
          </Badge>
          <span className="truncate font-display text-xl font-extrabold tracking-tight text-ink">
            {formatBDT(listing.price)}
          </span>
        </div>

        <div className="space-y-1.5">
          <Link href={`/listings/${listing._id}`}>
            <h3 className="line-clamp-1 font-display text-base font-bold tracking-tight text-ink transition-colors group-hover:text-tomato">
              {listing.title}
            </h3>
          </Link>
          <p className="line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-muted-foreground">
            {listing.description}
          </p>
        </div>

        <div className="mt-auto space-y-3 pt-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-tomato" />
            <span className="truncate">{listing.location}</span>
          </div>

          <Button asChild size="sm" className="w-full gap-1.5">
            <Link href={`/listings/${listing._id}`}>
              View Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}

export function ListingCardSkeleton() {
  return (
    <Card className="flex h-full flex-col overflow-hidden bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none border-0 border-b-2 border-ink/20" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-6 w-24" />
        </div>
        <Skeleton className="h-5 w-3/4" />
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="mt-auto space-y-3 pt-2">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-9 w-full" />
        </div>
      </div>
    </Card>
  );
}
