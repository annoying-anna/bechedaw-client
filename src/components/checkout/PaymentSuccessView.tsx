"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Package } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Order, PaymentRecord } from "@/types";

interface VerifyResponse {
  alreadyProcessed: boolean;
  refunded?: boolean;
  payment: PaymentRecord | null;
  order: Order;
}

export function PaymentSuccessView() {
  const searchParams = useSearchParams();
  const { isLoading: authLoading } = useAuth();
  const sessionId = searchParams.get("session_id");

  const verifiedRef = useRef(false);
  const [status, setStatus] = useState<"loading" | "success" | "refunded" | "error">("loading");
  const [result, setResult] = useState<VerifyResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!sessionId) {
      setStatus("error");
      setErrorMsg("Missing Stripe session ID.");
      return;
    }
    if (verifiedRef.current) return;
    verifiedRef.current = true;

    apiFetch<VerifyResponse>("/payments/verify", {
      method: "POST",
      auth: true,
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (!res.data) {
          throw new Error("Verification returned empty response.");
        }
        setResult(res.data);
        setStatus(res.data.refunded ? "refunded" : "success");
      })
      .catch((err) => {
        setStatus("error");
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "We could not verify your payment right now."
        );
      });
  }, [authLoading, sessionId]);

  if (status === "loading") {
    return (
      <Card className="mx-auto max-w-lg space-y-4 p-10 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" />
        <h1 className="text-xl font-bold text-foreground">
          Verifying your payment...
        </h1>
        <p className="text-sm text-muted-foreground">
          Confirming your transaction directly with Stripe. Please do not close
          this page.
        </p>
      </Card>
    );
  }

  if (status === "error") {
    return (
      <Card className="mx-auto max-w-lg space-y-5 p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-7 w-7" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-foreground">
            Payment Verification Failed
          </h1>
          <p className="text-sm text-muted-foreground">{errorMsg}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard/user/orders">My Orders</Link>
          </Button>
          <Button asChild>
            <Link href="/listings">Browse Listings</Link>
          </Button>
        </div>
      </Card>
    );
  }

  const orderId = result?.order?._id || "";
  const isRefunded = status === "refunded";

  return (
    <Card className="mx-auto max-w-xl space-y-6 p-8 text-center shadow-md sm:p-10">
      <div
        className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
          isRefunded
            ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
            : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
        }`}
      >
        <CheckCircle2 className="h-8 w-8" />
      </div>

      <div className="space-y-2">
        <Badge variant={isRefunded ? "warning" : "success"}>
          {isRefunded ? "Auto-Refunded" : "Payment Confirmed"}
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          {isRefunded
            ? "Item already sold — payment refunded"
            : "Thank you for your purchase!"}
        </h1>
        <p className="text-sm text-muted-foreground">
          {isRefunded
            ? "Another buyer completed payment for this listing moments earlier. Your Stripe payment has been automatically refunded."
            : "Your payment has been verified and your order is now confirmed. The seller has been notified to ship your item."}
        </p>
      </div>

      <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-4 text-left text-sm">
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Order ID</span>
          <span className="font-mono text-xs font-medium text-foreground">
            {orderId}
          </span>
        </div>
        {result?.payment?.transactionId && (
          <div className="flex justify-between gap-2">
            <span className="text-muted-foreground">Transaction ID</span>
            <span className="font-mono text-xs font-medium text-foreground truncate max-w-[230px]">
              {result.payment.transactionId}
            </span>
          </div>
        )}
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Amount</span>
          <span className="font-semibold text-primary">
            {formatBDT(result?.payment?.amount ?? result?.order?.amount ?? 0)}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-muted-foreground">Payment Status</span>
          <span className="font-medium capitalize text-foreground">
            {result?.payment?.status ?? result?.order?.paymentStatus ?? "paid"}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-1">
        {orderId && (
          <Button asChild className="gap-2">
            <Link href={`/dashboard/user/orders/${orderId}`}>
              <Package className="h-4 w-4" />
              View Order Details
            </Link>
          </Button>
        )}
        <Button asChild variant="outline">
          <Link href="/listings">Browse Listings</Link>
        </Button>
      </div>
    </Card>
  );
}
