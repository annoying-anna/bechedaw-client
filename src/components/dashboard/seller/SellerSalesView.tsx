"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import { useCallback, useState } from "react";
import { CheckCircle2, ShoppingBag, Truck } from "lucide-react";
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

export function SellerSalesView() {
  const [sales, setSales] = useState<Order[]>([]);
  const [titlesById, setTitlesById] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [pendingAction, setPendingAction] = useState<{
    order: Order;
    nextStatus: "shipped" | "delivered";
  } | null>(null);

  const loadSales = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Order[]>("/orders/my-sales", { auth: true });
      const list = Array.isArray(res.data) ? res.data : [];
      setSales(list);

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
        err instanceof Error ? err.message : "Could not load your sales."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useDashboardLoad(loadSales);

  const handleConfirmTransition = async () => {
    if (!pendingAction) return;
    setBusy(true);
    try {
      await apiFetch(`/orders/${pendingAction.order._id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: pendingAction.nextStatus }),
      });
      toast.success(
        `Order marked as ${pendingAction.nextStatus}. The buyer has been notified.`
      );
      setPendingAction(null);
      await loadSales();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update order status."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          My Sales
        </h1>
        <p className="text-sm text-muted-foreground">
          Review incoming orders and update shipment status once paid.
        </p>
      </div>

      {loading ? (
        <Card className="space-y-3 p-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </Card>
      ) : sales.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-14 text-center">
          <ShoppingBag className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">
            No sales yet
          </h2>
          <p className="text-sm text-muted-foreground">
            Orders placed for your approved listings will appear here.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order</th>
                  <th className="px-4 py-3 font-semibold">Listing</th>
                  <th className="px-4 py-3 font-semibold">Buyer &amp; Address</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sales.map((order) => {
                  const canShip =
                    order.paymentStatus === "paid" &&
                    order.status === "confirmed";
                  const canDeliver = order.status === "shipped";

                  return (
                    <tr key={order._id} className="hover:bg-muted/20">
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-medium text-foreground">
                          #{order._id.slice(-8)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="max-w-[200px] truncate font-medium text-foreground">
                          {titlesById[order.listingId] ||
                            `Listing #${order.listingId.slice(-6)}`}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-foreground">
                          Buyer #{order.buyerId.slice(-6)}
                        </p>
                        <p className="max-w-[220px] truncate text-xs text-muted-foreground">
                          {order.shippingAddress}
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
                      <td className="px-4 py-3 text-right">
                        {canShip ? (
                          <Button
                            size="sm"
                            onClick={() =>
                              setPendingAction({ order, nextStatus: "shipped" })
                            }
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <Truck className="h-3.5 w-3.5" />
                            Mark Shipped
                          </Button>
                        ) : canDeliver ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setPendingAction({
                                order,
                                nextStatus: "delivered",
                              })
                            }
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Delivered
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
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
        open={Boolean(pendingAction)}
        variant="default"
        title={
          pendingAction?.nextStatus === "shipped"
            ? "Mark order as shipped?"
            : "Mark order as delivered?"
        }
        description={
          pendingAction?.nextStatus === "shipped"
            ? "Confirm that you have dispatched this item. The buyer will be notified right away."
            : "Confirm that this order has been delivered to the buyer."
        }
        confirmLabel={
          pendingAction?.nextStatus === "shipped"
            ? "Mark as Shipped"
            : "Mark as Delivered"
        }
        loading={busy}
        onCancel={() => setPendingAction(null)}
        onConfirm={() => void handleConfirmTransition()}
      />
    </div>
  );
}
