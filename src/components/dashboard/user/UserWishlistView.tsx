"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Heart, MapPin, Package, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Listing } from "@/types";

interface WishlistResponse {
  wishlist: string[];
  listings: Listing[];
}

export function UserWishlistView() {
  const { refreshSession } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<WishlistResponse>("/users/wishlist", { auth: true })
      .then((res) => {
        if (!active) return;
        setListings(Array.isArray(res.data?.listings) ? res.data.listings : []);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(
          err instanceof Error ? err.message : "Could not load wishlist."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRemove = async (listingId: string) => {
    setRemovingId(listingId);
    try {
      await apiFetch(`/users/wishlist/${listingId}`, {
        method: "DELETE",
        auth: true,
      });
      setListings((prev) => prev.filter((item) => item._id !== listingId));
      toast.success("Removed from wishlist");
      void refreshSession();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove item."
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Wishlist
        </h1>
        <p className="text-sm text-muted-foreground">
          Saved listings you want to revisit or buy later.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-2 p-4">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-9 w-full" />
              </div>
            </Card>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed p-14 text-center">
          <Heart className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">
            Your wishlist is empty
          </h2>
          <p className="text-sm text-muted-foreground">
            Save listings from the marketplace to keep track of them here.
          </p>
          <Button asChild size="sm">
            <Link href="/listings">Browse Listings</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {listings.map((item) => {
            const isSold = item.status === "sold";
            return (
              <Card
                key={item._id}
                className="flex h-full flex-col overflow-hidden"
              >
                <Link
                  href={`/listings/${item._id}`}
                  className="relative aspect-[4/3] w-full bg-muted"
                >
                  {item.images?.[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.images[0]}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                      <Package className="h-10 w-10 opacity-40" />
                    </div>
                  )}
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <Badge variant="info">
                      {formatConditionLabel(item.condition)}
                    </Badge>
                    {isSold && <Badge variant="destructive">Sold</Badge>}
                  </div>
                </Link>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="line-clamp-1 text-base font-semibold text-foreground">
                        {item.title}
                      </h2>
                      <span className="shrink-0 font-bold text-primary">
                        {formatBDT(item.price)}
                      </span>
                    </div>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      {item.location}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-col gap-2 pt-2">
                    <div className="grid grid-cols-2 gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/listings/${item._id}`}>View Details</Link>
                      </Button>
                      {isSold ? (
                        <Button size="sm" disabled variant="secondary">
                          Sold
                        </Button>
                      ) : (
                        <Button asChild size="sm" className="gap-1">
                          <Link href={`/checkout/${item._id}`}>
                            Buy Now
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      )}
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={removingId === item._id}
                      onClick={() => void handleRemove(item._id)}
                      className="gap-1.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove from Wishlist
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
