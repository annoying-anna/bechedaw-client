"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Package,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Listing, Order } from "@/types";

const shippingSchema = z.object({
  shippingAddress: z
    .string()
    .trim()
    .min(5, "Please enter a complete shipping address (min 5 characters)")
    .max(500),
});

interface CheckoutViewProps {
  listingId: string;
}

export function CheckoutView({ listingId }: CheckoutViewProps) {
  const { user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shippingAddress, setShippingAddress] = useState("");
  const [addressError, setAddressError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.address && !shippingAddress) {
      setShippingAddress(user.address);
    }
  }, [shippingAddress, user?.address]);

  useEffect(() => {
    let active = true;
    apiFetch<Listing>(`/listings/${listingId}`)
      .then((res) => {
        if (!active) return;
        setListing(res.data ?? null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : "Listing not available."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [listingId]);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = shippingSchema.safeParse({ shippingAddress });
    if (!parsed.success) {
      setAddressError(parsed.error.issues[0]?.message || "Invalid address");
      return;
    }

    setAddressError(null);
    setSubmitting(true);

    try {
      // Step 1: Create or reuse unpaid pending order (amount derived strictly on backend)
      const orderRes = await apiFetch<Order>("/orders", {
        method: "POST",
        auth: true,
        body: JSON.stringify({
          listingId,
          shippingAddress: parsed.data.shippingAddress,
        }),
      });

      const orderId = orderRes.data?._id;
      if (!orderId) {
        throw new Error("Order creation did not return an order ID.");
      }

      // Step 2: Create Stripe Checkout Session
      const sessionRes = await apiFetch<{ sessionId: string; url: string | null }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({ orderId }),
        }
      );

      const checkoutUrl = sessionRes.data?.url;
      if (!checkoutUrl) {
        throw new Error("Stripe Checkout URL was not returned.");
      }

      // Step 3: Redirect to Stripe Checkout
      window.location.assign(checkoutUrl);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not start checkout. Please try again.";
      toast.error(msg);
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-44" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 rounded-xl lg:col-span-7" />
          <Skeleton className="h-72 rounded-xl lg:col-span-5" />
        </div>
      </section>
    );
  }

  if (errorMsg || !listing) {
    return (
      <section className="mx-auto max-w-xl px-4 py-20 text-center">
        <Card className="space-y-4 p-8">
          <Package className="mx-auto h-10 w-10 text-muted-foreground" />
          <h1 className="text-xl font-bold">Checkout Unavailable</h1>
          <p className="text-sm text-muted-foreground">
            {errorMsg || "This listing could not be found."}
          </p>
          <Button asChild>
            <Link href="/listings">Browse Listings</Link>
          </Button>
        </Card>
      </section>
    );
  }

  const currentUserId = user?._id || user?.id;
  const blocked =
    listing.status === "sold" ||
    (currentUserId && listing.sellerId === currentUserId);

  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
        <Link href={`/listings/${listing._id}`}>
          <ArrowLeft className="h-4 w-4" />
          Back to Listing
        </Link>
      </Button>

      <div className="space-y-1">
        <Badge variant="info">Secure Checkout</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Confirm Your Order
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="space-y-5 p-6 lg:col-span-7">
          <h2 className="text-lg font-semibold text-foreground">
            Shipping Details
          </h2>

          {blocked ? (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              {listing.status === "sold"
                ? "This listing has already been sold and cannot be purchased."
                : "You cannot purchase your own listing."}
            </div>
          ) : (
            <form onSubmit={(e) => void handleCheckout(e)} className="space-y-5">
              <div className="space-y-1.5">
                <label
                  htmlFor="shipping-address"
                  className="text-sm font-medium text-foreground"
                >
                  Shipping Address
                </label>
                <textarea
                  id="shipping-address"
                  rows={4}
                  value={shippingAddress}
                  onChange={(e) => {
                    setShippingAddress(e.target.value);
                    setAddressError(null);
                  }}
                  placeholder="House/Flat, Road, Area, City, Postal Code"
                  className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                {addressError && (
                  <p className="text-xs text-destructive">{addressError}</p>
                )}
              </div>

              <div className="flex items-start gap-2.5 rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  You will be redirected to Stripe&apos;s secure checkout page.
                  The final amount is retrieved strictly from the Bechedaw.com
                  database.
                </span>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="w-full gap-2"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="h-4 w-4" />
                )}
                {submitting ? "Redirecting to Stripe..." : "Proceed to Payment"}
              </Button>
            </form>
          )}
        </Card>

        {/* Read-only Order Summary */}
        <Card className="h-fit space-y-4 p-6 lg:col-span-5">
          <h2 className="text-lg font-semibold text-foreground">
            Order Summary
          </h2>

          <div className="flex gap-3">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
              {listing.images?.[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={listing.images[0]}
                  alt={listing.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <Package className="h-6 w-6 opacity-50" />
                </div>
              )}
            </div>
            <div className="min-w-0 space-y-1">
              <p className="line-clamp-2 text-sm font-semibold text-foreground">
                {listing.title}
              </p>
              <Badge variant="outline" className="text-[11px]">
                {formatConditionLabel(listing.condition)}
              </Badge>
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="h-3 w-3 text-primary" />
                {listing.location}
              </p>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Item Price (Verified)</span>
              <span>{formatBDT(listing.price)}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
              <span>Total</span>
              <span className="text-primary">{formatBDT(listing.price)}</span>
            </div>
          </div>
        </Card>
      </div>
    </section>
  );
}
