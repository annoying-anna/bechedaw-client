"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import Link from "next/link";
import { useCallback, useState } from "react";
import { CreditCard, Eye, Loader2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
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
import type { Listing, Order } from "@/types";

export function UserOrdersView({
  endpoint = "/orders/my-orders",
  title = "My Orders",
  subtitle = "Track orders, complete pending payments, confirm delivery, and leave reviews.",
  detailsBasePath = "/dashboard/user/orders",
}: {
  endpoint?: string;
  title?: string;
  subtitle?: string;
  detailsBasePath?: string;
}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [titlesById, setTitlesById] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Order[]>(endpoint, { auth: true });
      const list = Array.isArray(res.data) ? res.data : [];
      setOrders(list);

      const uniqueIds = Array.from(new Set(list.map((o) => o.listingId)));
      const entries = await Promise.allSettled(
        uniqueIds.map(async (lid) => {
          const lr = await apiFetch<Listing>(`/listings/${lid}`, { auth: true });
          return [lid, lr.data?.title || ""] as const;
        })
      );

      const map: Record<string, string> = {};
      for (const entry of entries) {
        if (entry.status === "fulfilled" && entry.value[1]) {
          map[entry.value[0]] = entry.value[1];
        }
      }
      setTitlesById(map);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load orders."
      );
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useDashboardLoad(loadOrders);

  const handleStatusUpdate = async (
    orderId: string,
    status: "delivered" | "cancelled"
  ) => {
    setBusyId(orderId);
    try {
      await apiFetch(`/orders/${orderId}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status }),
      });
      toast.success(
        status === "delivered"
          ? "Order marked as delivered! You can now leave a review."
          : "Unpaid order cancelled."
      );
      setCancelTarget(null);
      await loadOrders();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update order."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handlePayNow = async (orderId: string) => {
    setBusyId(orderId);
    try {
      const res = await apiFetch<{ url: string | null }>(
        "/payments/create-checkout-session",
        {
          method: "POST",
          auth: true,
          body: JSON.stringify({ orderId }),
        }
      );
      if (!res.data?.url) {
        throw new Error("Could not open Stripe Checkout.");
      }
      window.location.assign(res.data.url);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not initiate payment."
      );
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>

      {loading ? (
        <Card className="space-y-3 p-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </Card>
      ) : orders.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed p-14 text-center">
          <ShoppingCart className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">
            No orders found
          </h2>
          <p className="text-sm text-muted-foreground">
            Once you buy an item from the marketplace, it will appear here.
          </p>
          <Button asChild size="sm">
            <Link href="/listings">Browse Listings</Link>
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Listing</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => {
                  const isBusy = busyId === order._id;
                  const canPay =
                    order.status === "pending" &&
                    order.paymentStatus === "unpaid";
                  const canDeliver = order.status === "shipped";
                  const canReview = order.status === "delivered";

                  return (
                    <tr
                      key={order._id}
                      className="transition-colors hover:bg-muted/20"
                    >
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-medium text-foreground">
                          #{order._id.slice(-8)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="max-w-[220px] truncate font-medium text-foreground">
                          {titlesById[order.listingId] ||
                            `Listing #${order.listingId.slice(-6)}`}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-semibold text-primary">
                        {formatBDT(order.amount)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={getPaymentStatusVariant(order.paymentStatus)}
                        >
                          {order.paymentStatus}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getOrderStatusVariant(order.status)}>
                          {order.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          {canPay && (
                            <>
                              <Button
                                size="sm"
                                disabled={isBusy}
                                onClick={() => void handlePayNow(order._id)}
                                className="h-8 gap-1 px-2.5 text-xs"
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <CreditCard className="h-3 w-3" />
                                )}
                                Pay Now
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={isBusy}
                                onClick={() => setCancelTarget(order)}
                                className="h-8 px-2.5 text-xs"
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                          {canDeliver && (
                            <Button
                              size="sm"
                              disabled={isBusy}
                              onClick={() =>
                                void handleStatusUpdate(order._id, "delivered")
                              }
                              className="h-8 px-2.5 text-xs"
                            >
                              Mark Delivered
                            </Button>
                          )}
                          {canReview && (
                            <Button
                              asChild
                              size="sm"
                              variant="secondary"
                              className="h-8 px-2.5 text-xs"
                            >
                              <Link
                                href={`${detailsBasePath}/${order._id}#review`}
                              >
                                Review
                              </Link>
                            </Button>
                          )}
                          <Button
                            asChild
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <Link href={`${detailsBasePath}/${order._id}`}>
                              <Eye className="h-3.5 w-3.5" />
                              Details
                            </Link>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel unpaid order?"
        description="Are you sure you want to cancel this pending order? You can always place a new order later if the listing is still available."
        confirmLabel="Cancel Order"
        loading={Boolean(cancelTarget && busyId === cancelTarget._id)}
        onCancel={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            void handleStatusUpdate(cancelTarget._id, "cancelled");
          }
        }}
      />
    </div>
  );
}
