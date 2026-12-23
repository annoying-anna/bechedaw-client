"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Eye,
  Heart,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Category, Listing, RatingSummary } from "@/types";

interface ListingDetailsViewProps {
  id: string;
}

function StarRow({ rating }: { rating: number }) {
  const rounded = Math.round(rating);
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={
            i < rounded
              ? "h-4 w-4 fill-amber-400 text-amber-400"
              : "h-4 w-4 text-muted-foreground/30"
          }
        />
      ))}
    </div>
  );
}

export function ListingDetailsView({ id }: ListingDetailsViewProps) {
  const router = useRouter();
  const { user, isLoading: authLoading, refreshSession } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [categoryName, setCategoryName] = useState<string>("");
  const [listingReviews, setListingReviews] = useState<RatingSummary>({
    averageRating: 0,
    totalReviews: 0,
    reviews: [],
  });
  const [sellerRating, setSellerRating] = useState<{
    averageRating: number;
    totalReviews: number;
  }>({ averageRating: 0, totalReviews: 0 });
  const [activeImage, setActiveImage] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [optimistic, setIsWishlisted] = useState<boolean>();
  const isWishlisted = optimistic ?? Boolean(user?.wishlist?.includes(id));

  const currentUserId = user?._id || user?.id || "";
  const isAuthenticated = Boolean(currentUserId);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    async function load() {
      setLoading(true);
      setErrorMsg(null);
      try {
        const [listingRes, catsRes] = await Promise.all([
          apiFetch<Listing>(`/listings/${id}`, { auth: isAuthenticated }),
          apiFetch<Category[]>("/categories").catch(() => ({ data: [] as Category[] })),
        ]);

        if (!active) return;
        const item = listingRes.data;
        if (!item) {
          setErrorMsg("Listing not found.");
          return;
        }

        setListing(item);
        setActiveImage(item.images?.[0] || "");

        const matchedCat = catsRes.data?.find(
          (cat) => cat._id === item.categoryId
        );
        setCategoryName(matchedCat?.name || "Marketplace");

        const [lrRes, srRes] = await Promise.all([
          apiFetch<RatingSummary>(`/reviews/listing/${item._id}`).catch(() => null),
          apiFetch<RatingSummary>(`/reviews/seller/${item.sellerId}`).catch(() => null),
        ]);

        if (!active) return;
        if (lrRes?.data) setListingReviews(lrRes.data);
        if (srRes?.data) {
          setSellerRating({
            averageRating: srRes.data.averageRating,
            totalReviews: srRes.data.totalReviews,
          });
        }
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Listing not found."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [authLoading, id, isAuthenticated]);

  const handleToggleWishlist = async () => {
    if (!user) {
      toast.info("Please sign in to save listings to your wishlist.");
      router.push(`/login?redirect=${encodeURIComponent(`/listings/${id}`)}`);
      return;
    }

    if (wishlistBusy) return;
    const prev = isWishlisted;
    setIsWishlisted(!prev);
    setWishlistBusy(true);

    try {
      await apiFetch(`/users/wishlist/${id}`, {
        method: prev ? "DELETE" : "POST",
        auth: true,
      });
      toast.success(prev ? "Removed from wishlist" : "Saved to wishlist");
      await refreshSession();
    } catch (err) {
      setIsWishlisted(prev);
      toast.error(
        err instanceof Error ? err.message : "Could not update wishlist."
      );
    } finally {
      setIsWishlisted(undefined);
      setWishlistBusy(false);
    }
  };

  const handleBuyNow = () => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/listings/${id}`)}`);
      return;
    }
    router.push(`/checkout/${id}`);
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-32" />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
            <div className="grid grid-cols-4 gap-3">
              <Skeleton className="aspect-square rounded-lg" />
              <Skeleton className="aspect-square rounded-lg" />
              <Skeleton className="aspect-square rounded-lg" />
              <Skeleton className="aspect-square rounded-lg" />
            </div>
          </div>
          <div className="space-y-4 lg:col-span-5">
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-lg" />
          </div>
        </div>
      </section>
    );
  }

  if (errorMsg || !listing) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Card className="space-y-4 p-10">
          <Package className="mx-auto h-10 w-10 text-muted-foreground" />
          <h1 className="text-2xl font-bold text-foreground">
            Listing Unavailable
          </h1>
          <p className="text-sm text-muted-foreground">
            {errorMsg || "This listing may have been removed or is awaiting approval."}
          </p>
          <div className="pt-2">
            <Button asChild>
              <Link href="/listings">Browse All Listings</Link>
            </Button>
          </div>
        </Card>
      </section>
    );
  }

  const isOwnListing = Boolean(currentUserId && listing.sellerId === currentUserId);
  const isSold = listing.status === "sold";
  const isAvailable =
    listing.status === "approved" || listing.status === "active";

  return (
    <section className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
        <Link href="/listings">
          <ArrowLeft className="h-4 w-4" />
          Back to Listings
        </Link>
      </Button>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Image Gallery */}
        <div className="space-y-4 lg:col-span-7">
          <Card className="overflow-hidden border-border">
            <div className="aspect-[4/3] w-full bg-muted">
              {activeImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeImage}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <Package className="h-12 w-12 opacity-40" />
                </div>
              )}
            </div>
          </Card>

          {listing.images && listing.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
              {listing.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                    activeImage === img
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img}
                    alt={`${listing.title} thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Description */}
          <Card className="space-y-3 p-6">
            <h2 className="text-lg font-semibold text-foreground">
              Product Description
            </h2>
            <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {listing.description}
            </p>
          </Card>
        </div>

        {/* Details & Purchase Panel */}
        <div className="space-y-5 lg:col-span-5">
          <Card className="space-y-5 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="outline">{categoryName}</Badge>
              <Badge variant="info">
                {formatConditionLabel(listing.condition)}
              </Badge>
              {listing.isFeatured && (
                <Badge className="bg-amber-500 text-slate-950 hover:bg-amber-500">
                  Featured
                </Badge>
              )}
              {!isAvailable && (
                <Badge variant={isSold ? "destructive" : "warning"}>
                  {listing.status.toUpperCase()}
                </Badge>
              )}
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {listing.title}
              </h1>
              <p className="text-3xl font-bold text-primary">
                {formatBDT(listing.price)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-y border-border py-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-primary" />
                {listing.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-4 w-4 text-primary" />
                {listing.views} views
              </span>
            </div>

            <div className="space-y-3">
              {isOwnListing ? (
                <Button disabled className="w-full" variant="secondary">
                  Your Listing
                </Button>
              ) : isSold ? (
                <Button disabled className="w-full" variant="secondary">
                  Sold
                </Button>
              ) : isAvailable ? (
                <Button
                  size="lg"
                  onClick={handleBuyNow}
                  className="w-full gap-2"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Buy Now
                </Button>
              ) : (
                <Button disabled className="w-full" variant="secondary">
                  Unavailable ({listing.status})
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                disabled={wishlistBusy || isOwnListing}
                onClick={() => void handleToggleWishlist()}
                className="w-full gap-2"
              >
                <Heart
                  className={
                    isWishlisted
                      ? "h-4 w-4 fill-rose-500 text-rose-500"
                      : "h-4 w-4"
                  }
                />
                {isWishlisted ? "Saved in Wishlist" : "Save to Wishlist"}
              </Button>
            </div>

            <div className="flex items-start gap-2.5 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>
                Pay exclusively through Bechedaw.com Stripe checkout. Prices are
                verified on the server and protected against duplicate charges.
              </span>
            </div>
          </Card>

          {/* Seller Info Card */}
          <Card className="space-y-3 p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Store className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Verified Seller
                </p>
                <p className="truncate text-sm font-semibold text-foreground">
                  Seller #{listing.sellerId.slice(-6)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
              <div className="flex items-center gap-2">
                <StarRow rating={sellerRating.averageRating} />
                <span className="font-semibold text-foreground">
                  {sellerRating.averageRating > 0
                    ? sellerRating.averageRating.toFixed(1)
                    : "New"}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {sellerRating.totalReviews}{" "}
                {sellerRating.totalReviews === 1 ? "review" : "reviews"}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Buyer Reviews
          </h2>
          {listingReviews.totalReviews > 0 && (
            <div className="flex items-center gap-2 text-sm">
              <StarRow rating={listingReviews.averageRating} />
              <span className="font-semibold text-foreground">
                {listingReviews.averageRating.toFixed(1)}
              </span>
              <span className="text-muted-foreground">
                ({listingReviews.totalReviews})
              </span>
            </div>
          )}
        </div>

        {listingReviews.reviews.length === 0 ? (
          <Card className="border-dashed p-10 text-center text-sm text-muted-foreground">
            No reviews yet for this listing. Reviews are unlocked once a buyer
            marks their delivered order as received.
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {listingReviews.reviews.map((review) => (
              <Card key={review._id} className="space-y-2.5 p-5">
                <div className="flex items-center justify-between">
                  <StarRow rating={review.rating} />
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm leading-6 text-foreground">
                  {review.comment}
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}
