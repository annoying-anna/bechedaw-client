"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CreditCard,
  Heart,
  ShoppingCart,
  Star,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  getOrderStatusVariant,
  getPaymentStatusVariant,
} from "@/components/dashboard/statusBadges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { OrderStatus, PaymentStatus } from "@/types";

interface UserAnalyticsData {
  totalOrders: number;
  totalAmountSpent: number;
  wishlistCount: number;
  recentOrders: Array<{
    _id: string;
    listingId: string;
    amount: number;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
    listing?: { _id: string; title: string; images?: string[] };
  }>;
  recentReviews: Array<{
    _id: string;
    listingId: string;
    rating: number;
    comment: string;
    createdAt: string;
    listing?: { _id: string; title: string };
  }>;
}

export function UserOverviewView() {
  const [data, setData] = useState<UserAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<UserAnalyticsData>("/analytics/user", { auth: true })
      .then((res) => {
        if (!active) return;
        setData(res.data ?? null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Could not load dashboard stats."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-56" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Buyer Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Track your purchases, spending, wishlist, and submitted reviews.
        </p>
      </div>

      {errorMsg && (
        <Card className="border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {errorMsg}
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Orders Placed"
          value={data?.totalOrders ?? 0}
          icon={<ShoppingCart className="h-5 w-5" />}
        />
        <StatCard
          label="Total Amount Spent"
          value={formatBDT(data?.totalAmountSpent ?? 0)}
          icon={<CreditCard className="h-5 w-5" />}
          helper="Paid orders only"
        />
        <StatCard
          label="Wishlist Items"
          value={data?.wishlistCount ?? 0}
          icon={<Heart className="h-5 w-5" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Recent Orders */}
        <Card className="flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              Recent Orders
            </h2>
            <Button asChild variant="ghost" size="sm" className="gap-1">
              <Link href="/dashboard/user/orders">
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          {!data || data.recentOrders.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border py-10 text-center">
              <p className="text-sm text-muted-foreground">No orders yet.</p>
              <Button asChild variant="outline" size="sm" className="mt-3">
                <Link href="/listings">Browse Listings</Link>
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {data.recentOrders.map((order) => (
                <Link
                  key={order._id}
                  href={`/dashboard/user/orders/${order._id}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 transition-colors hover:bg-muted/40"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {order.listing?.title || `Order #${order._id.slice(-6)}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()} &middot;{" "}
                      <span className="font-medium text-primary">
                        {formatBDT(order.amount)}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={getPaymentStatusVariant(order.paymentStatus)}>
                      {order.paymentStatus}
                    </Badge>
                    <Badge variant={getOrderStatusVariant(order.status)}>
                      {order.status}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Reviews */}
        <Card className="flex flex-col p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-foreground">
              Recent Reviews
            </h2>
            <Button asChild variant="ghost" size="sm" className="gap-1">
              <Link href="/dashboard/user/reviews">
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          {!data || data.recentReviews.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border py-10 text-center">
              <p className="text-sm text-muted-foreground">
                You haven&apos;t submitted any reviews yet.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {data.recentReviews.map((review) => (
                <div key={review._id} className="space-y-1.5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {review.listing?.title || "Purchased Item"}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {review.rating}/5
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
