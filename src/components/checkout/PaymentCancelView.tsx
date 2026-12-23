"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { CreditCard, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { getOrdersPathByRole } from "@/lib/format";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/services/api";

export function PaymentCancelView() {
  const router = useRouter();
  const { user } = useAuth();
  const ordersPath = getOrdersPathByRole(user?.role);
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const handleRetry = async () => {
    if (!orderId) return;
    setRetrying(true);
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
        throw new Error("Could not reopen Stripe checkout.");
      }
      window.location.assign(res.data.url);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to retry payment."
      );
      setRetrying(false);
    }
  };

  const handleCancelOrder = async () => {
    if (!orderId) return;
    setCancelling(true);
    try {
      await apiFetch(`/orders/${orderId}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: "cancelled" }),
      });
      toast.success("Unpaid order cancelled.");
      router.push(ordersPath);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel order."
      );
      setCancelling(false);
      setConfirmOpen(false);
    }
  };

  return (
    <Card className="mx-auto max-w-xl space-y-6 p-8 text-center shadow-md sm:p-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
        <XCircle className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <Badge variant="warning">Payment Cancelled</Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Checkout was cancelled
        </h1>
        <p className="text-sm text-muted-foreground">
          No charge was made to your card. You can retry payment now, cancel
          this unpaid order, or return to your orders list.
        </p>
      </div>

      {orderId && (
        <p className="rounded-lg bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
          Order ID: {orderId}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        {orderId && (
          <>
            <Button
              type="button"
              disabled={retrying || cancelling}
              onClick={() => void handleRetry()}
              className="gap-2"
            >
              {retrying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              Retry Payment
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={retrying || cancelling}
              onClick={() => setConfirmOpen(true)}
            >
              {cancelling ? "Cancelling..." : "Cancel Order"}
            </Button>
          </>
        )}
        <Button asChild variant="outline">
          <Link href={ordersPath}>Return to My Orders</Link>
        </Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title="Cancel this order?"
        description="You won’t be able to retry payment for this order. You can place a new order if the item is still available."
        confirmLabel="Cancel order"
        cancelLabel="Keep order"
        loading={cancelling}
        onConfirm={handleCancelOrder}
        onCancel={() => setConfirmOpen(false)}
      />
    </Card>
  );
}
