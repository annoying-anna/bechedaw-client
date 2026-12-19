"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/services/api";
import type { Review } from "@/types";

export function UserReviewsView() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<Review[]>("/reviews/my-reviews", { auth: true })
      .then((res) => {
        if (!active) return;
        setReviews(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(
          err instanceof Error ? err.message : "Could not load reviews."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Reviews
        </h1>
        <p className="text-sm text-muted-foreground">
          Feedback you&apos;ve submitted for delivered orders.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
      ) : reviews.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed p-14 text-center">
          <Star className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">
            No reviews submitted yet
          </h2>
          <p className="text-sm text-muted-foreground">
            Reviews can be posted once an order is marked as delivered.
          </p>
          <Button asChild size="sm" variant="outline">
            <Link href="/dashboard/user/orders">View My Orders</Link>
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <Card key={review._id} className="space-y-3 p-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={
                        i < review.rating
                          ? "h-4 w-4 fill-amber-400 text-amber-400"
                          : "h-4 w-4 text-muted-foreground/30"
                      }
                    />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm leading-6 text-foreground">
                {review.comment}
              </p>
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-xs text-muted-foreground">
                <span>Order #{review.orderId.slice(-6)}</span>
                <Link
                  href={`/listings/${review.listingId}`}
                  className="font-medium text-primary hover:underline"
                >
                  View Listing
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
