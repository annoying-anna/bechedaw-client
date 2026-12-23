"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import { useCallback, useState, type FormEvent } from "react";
import { RotateCcw, Search, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  getOrderStatusVariant,
  getPaymentStatusVariant,
} from "@/components/dashboard/statusBadges";
import { PaginationControls } from "@/components/listings/PaginationControls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Order, OrderStatus, PaymentStatus } from "@/types";

export function AdminOrdersView() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | OrderStatus>("");
  const [paymentStatus, setPaymentStatus] = useState<"" | PaymentStatus>("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [refundTarget, setRefundTarget] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "15",
      });
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      if (paymentStatus) qs.set("paymentStatus", paymentStatus);
      if (startDate) qs.set("startDate", startDate);
      if (endDate) qs.set("endDate", endDate);

      const res = await apiFetch<Order[]>(
        `/orders/admin/all?${qs.toString()}`,
        { auth: true }
      );
      setOrders(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load orders."
      );
    } finally {
      setLoading(false);
    }
  }, [endDate, page, paymentStatus, search, startDate, status]);

  useDashboardLoad(loadOrders);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleReset = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setPaymentStatus("");
    setStartDate("");
    setEndDate("");
    setPage(1);
  };

  const handleRefund = async () => {
    if (!refundTarget) return;
    setBusy(true);
    try {
      await apiFetch(`/orders/${refundTarget._id}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: "refunded" }),
      });
      toast.success("Refund processed via Stripe and synced.");
      setRefundTarget(null);
      await loadOrders();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not process refund."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Orders
        </h1>
        <p className="text-sm text-muted-foreground">
          Filter platform orders by ID, user, status, payment state, or date and
          issue Stripe refunds.
        </p>
      </div>

      <Card className="p-4">
        <form onSubmit={handleSearch} className="grid grid-cols-1 gap-2 md:grid-cols-6">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Order ID, name, or email..."
              className="pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as "" | OrderStatus);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
          <select
            value={paymentStatus}
            onChange={(e) => {
              setPaymentStatus(e.target.value as "" | PaymentStatus);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All Payments</option>
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <Input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setPage(1);
            }}
            aria-label="Start date"
          />
          <div className="flex gap-1.5">
            <Input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              aria-label="End date"
              className="flex-1"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleReset}
              aria-label="Reset filters"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <Card className="space-y-3 p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </Card>
      ) : orders.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-14 text-center">
          <ShoppingCart className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No orders found.</p>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Buyer / Seller</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Payment</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((order) => {
                    const canRefund =
                      order.paymentStatus === "paid" &&
                      order.status !== "refunded";
                    return (
                      <tr key={order._id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <p className="font-mono text-xs font-medium">
                            #{order._id.slice(-8)}
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          <p>Buyer #{order.buyerId.slice(-6)}</p>
                          <p>Seller #{order.sellerId.slice(-6)}</p>
                        </td>
                        <td className="px-4 py-3 font-semibold text-primary">
                          {formatBDT(order.amount)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={getPaymentStatusVariant(
                              order.paymentStatus
                            )}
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
                          {canRefund ? (
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => setRefundTarget(order)}
                              className="h-8 px-2.5 text-xs"
                            >
                              Issue Refund
                            </Button>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <PaginationControls
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(refundTarget)}
        title="Issue Stripe refund?"
        description={`This will trigger a full Stripe refund of ${formatBDT(refundTarget?.amount ?? 0)} for order #${refundTarget?._id.slice(-8) || ""} and notify both buyer and seller.`}
        confirmLabel="Confirm Refund"
        loading={busy}
        onCancel={() => setRefundTarget(null)}
        onConfirm={() => void handleRefund()}
      />
    </div>
  );
}
