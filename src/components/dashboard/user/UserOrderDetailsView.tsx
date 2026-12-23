"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import Link from "next/link";
import { useCallback, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Download,
  Printer,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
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
import type { Listing, Order, Review } from "@/types";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z
    .string()
    .trim()
    .min(3, "Please write at least 3 characters")
    .max(1000),
});

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Payment Confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
] as const;

export function UserOrderDetailsView({
  orderId,
  backHref = "/dashboard/user/orders",
}: {
  orderId: string;
  backHref?: string;
}) {
  const [order, setOrder] = useState<Order | null>(null);
  const [listing, setListing] = useState<Listing | null>(null);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadOrder = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const orderRes = await apiFetch<Order>(`/orders/${orderId}`, {
        auth: true,
      });
      const o = orderRes.data;
      if (!o) {
        setErrorMsg("Order not found.");
        return;
      }
      setOrder(o);

      const [listingRes, reviewsRes] = await Promise.all([
        apiFetch<Listing>(`/listings/${o.listingId}`, { auth: true }).catch(
          () => null
        ),
        apiFetch<Review[]>("/reviews/my-reviews", { auth: true }).catch(
          () => null
        ),
      ]);

      if (listingRes?.data) setListing(listingRes.data);
      const foundReview = reviewsRes?.data?.find((r) => r.orderId === o._id);
      if (foundReview) setExistingReview(foundReview);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not load order details."
      );
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useDashboardLoad(loadOrder);

  const handleStatusUpdate = async (status: "delivered" | "cancelled") => {
    setBusy(true);
    try {
      const res = await apiFetch<Order>(`/orders/${orderId}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      });
      if (res.data) setOrder(res.data);
      setConfirmCancel(false);
      toast.success(
        status === "delivered"
          ? "Order marked as delivered! Feel free to leave a review."
          : "Order cancelled."
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update order status."
      );
    } finally {
      setBusy(false);
    }
  };

  const handlePayNow = async () => {
    setBusy(true);
    try {
      const res = await apiFetch<{ url: string | null }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({ orderId }),
        }
      );
      if (!res.data?.url) throw new Error("Could not open Stripe Checkout.");
      window.location.assign(res.data.url);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not initiate payment."
      );
      setBusy(false);
    }
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      setReviewError(parsed.error.issues[0]?.message || "Invalid review");
      return;
    }

    setReviewError(null);
    setSubmittingReview(true);
    try {
      const res = await apiFetch<Review>("/reviews", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          orderId,
          rating: parsed.data.rating,
          comment: parsed.data.comment,
        }),
      });
      if (res.data) setExistingReview(res.data);
      toast.success("Thank you! Your review has been submitted.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit review."
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <Card className="space-y-4 p-10 text-center">
        <Package className="mx-auto h-10 w-10 text-muted-foreground" />
        <h1 className="text-xl font-bold">Order Not Found</h1>
        <p className="text-sm text-muted-foreground">
          {errorMsg || "Unable to find this order."}
        </p>
        <Button asChild>
          <Link href={backHref}>Back to Orders</Link>
        </Button>
      </Card>
    );
  }

  const currentStepIdx = TIMELINE_STEPS.findIndex((s) => s.key === order.status);
  const isTerminalIssue =
    order.status === "cancelled" || order.status === "refunded";
  const canPay = order.status === "pending" && order.paymentStatus === "unpaid";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
          <Link href={backHref}>
            <ArrowLeft className="h-4 w-4" />
            Back to Orders
          </Link>
        </Button>

        {order.paymentStatus === "paid" && (
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <a
                download={`bechedaw-receipt-${order._id}.txt`}
                href={`data:text/plain;charset=utf-8,${encodeURIComponent([
                  "Bechedaw.com | Payment receipt",
                  "Order ID: " + order._id,
                  "Placed: " + new Date(order.createdAt).toLocaleString(),
                  "Item: " + (listing?.title || order.listingId),
                  "Seller ID: " + order.sellerId,
                  "Buyer ID: " + order.buyerId,
                  "Paid: BDT " + order.amount.toFixed(2),
                  "Payment method: Stripe",
                ].join("\n"))}`}
              >
                <Download className="h-4 w-4" />
                Download Receipt
              </a>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="gap-1.5"
            >
              <Printer className="h-4 w-4" />
              Print Receipt
            </Button>
          </div>
        )}
      </div>

      {/* Header Card */}
      <Card className="space-y-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="font-mono text-xs text-muted-foreground">
              Order ID: {order._id}
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {listing?.title || `Order #${order._id.slice(-8)}`}
            </h1>
            <p className="text-xs text-muted-foreground">
              Placed on {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={getPaymentStatusVariant(order.paymentStatus)}>
              Payment: {order.paymentStatus}
            </Badge>
            <Badge variant={getOrderStatusVariant(order.status)}>
              Status: {order.status}
            </Badge>
          </div>
        </div>

        {/* Order Timeline */}
        <div className="border-t border-border pt-5">
          {isTerminalIssue ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm font-medium text-destructive">
              This order is {order.status}.
            </div>
          ) : (
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {TIMELINE_STEPS.map((step, idx) => {
                const done = currentStepIdx >= idx;
                return (
                  <li
                    key={step.key}
                    className={`flex items-center gap-2 rounded-lg border p-3 text-xs font-medium ${
                      done
                        ? "border-primary/40 bg-primary/5 text-primary"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-4 w-4 shrink-0 ${
                        done ? "text-primary" : "text-muted-foreground/40"
                      }`}
                    />
                    <span>{step.label}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </Card>

      {/* Details Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="space-y-4 p-6 lg:col-span-7">
          <h2 className="text-lg font-semibold text-foreground">
            Item &amp; Delivery Information
          </h2>

          {listing && (
            <div className="flex items-center gap-4 rounded-lg border border-border bg-muted/30 p-3">
              {listing.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="h-16 w-20 rounded-md object-cover"
                />
              ) : (
                <div className="flex h-16 w-20 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Package className="h-6 w-6" />
                </div>
              )}
              <div className="min-w-0">
                <Link
                  href={`/listings/${listing._id}`}
                  className="line-clamp-1 text-sm font-semibold text-foreground hover:text-primary"
                >
                  {listing.title}
                </Link>
                <p className="text-xs text-muted-foreground">
                  Seller #{order.sellerId.slice(-6)}
                </p>
              </div>
            </div>
          )}

          <div className="space-y-2 text-sm">
            <p className="flex items-center gap-1.5 font-medium text-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              Shipping Address
            </p>
            <p className="whitespace-pre-line rounded-lg bg-muted/40 p-3 text-muted-foreground">
              {order.shippingAddress}
            </p>
          </div>
        </Card>

        <Card className="space-y-4 p-6 lg:col-span-5">
          <h2 className="text-lg font-semibold text-foreground">
            Payment Summary
          </h2>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Order Total</span>
              <span className="font-bold text-primary">
                {formatBDT(order.amount)}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Payment Status</span>
              <span className="capitalize text-foreground">
                {order.paymentStatus}
              </span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Order Status</span>
              <span className="capitalize text-foreground">{order.status}</span>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4 print:hidden">
            {canPay && (
              <>
                <Button
                  disabled={busy}
                  onClick={() => void handlePayNow()}
                  className="w-full gap-2"
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CreditCard className="h-4 w-4" />
                  )}
                  Pay Now via Stripe
                </Button>
                <Button
                  variant="destructive"
                  disabled={busy}
                  onClick={() => setConfirmCancel(true)}
                  className="w-full"
                >
                  Cancel Unpaid Order
                </Button>
              </>
            )}

            {order.status === "shipped" && (
              <Button
                disabled={busy}
                onClick={() => void handleStatusUpdate("delivered")}
                className="w-full gap-2"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Mark as Delivered
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Review Section */}
      {order.status === "delivered" && (
        <Card id="review" className="space-y-4 p-6 print:hidden">
          <h2 className="text-lg font-semibold text-foreground">
            {existingReview ? "Your Review" : "Leave a Review"}
          </h2>

          {existingReview ? (
            <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-4">
              <div className="flex items-center gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={
                      i < existingReview.rating
                        ? "h-4 w-4 fill-amber-400 text-amber-400"
                        : "h-4 w-4 text-muted-foreground/30"
                    }
                  />
                ))}
                <span className="ml-1 text-xs font-medium text-muted-foreground">
                  {new Date(existingReview.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-foreground">{existingReview.comment}</p>
            </div>
          ) : (
            <form
              onSubmit={(e) => void handleReviewSubmit(e)}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-foreground">
                  Rating
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRating(value)}
                      aria-label={`Rate ${value} star`}
                      className="rounded-md p-1 hover:bg-muted"
                    >
                      <Star
                        className={
                          value <= rating
                            ? "h-6 w-6 fill-amber-400 text-amber-400"
                            : "h-6 w-6 text-muted-foreground/40"
                        }
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-sm font-medium text-foreground">
                    {rating}/5
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="review-comment"
                  className="text-sm font-medium text-foreground"
                >
                  Comment
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    setReviewError(null);
                  }}
                  placeholder="Share your experience with the item condition and seller..."
                  className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                {reviewError && (
                  <p className="text-xs text-destructive">{reviewError}</p>
                )}
              </div>

              <Button
                type="submit"
                disabled={submittingReview}
                className="gap-2"
              >
                {submittingReview && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Submit Review
              </Button>
            </form>
          )}
        </Card>
      )}

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel unpaid order?"
        description="This will cancel your pending order. No payment has been charged."
        confirmLabel="Cancel Order"
        loading={busy}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => void handleStatusUpdate("cancelled")}
      />
    </div>
  );
}
