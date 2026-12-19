"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { getPaymentStatusVariant } from "@/components/dashboard/statusBadges";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { PaymentRecord } from "@/types";

export function UserPaymentsView({
  endpoint = "/payments/my-payments",
  title = "My Payments",
  subtitle = "Complete record of your Stripe transactions on Bechedaw.com.",
  orderLinkBase = "/dashboard/user/orders",
}: {
  endpoint?: string;
  title?: string;
  subtitle?: string;
  orderLinkBase?: string | null;
}) {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<PaymentRecord[]>(endpoint, { auth: true })
      .then((res) => {
        if (!active) return;
        setPayments(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(
          err instanceof Error ? err.message : "Could not load payment history."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [endpoint]);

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
      ) : payments.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-14 text-center">
          <CreditCard className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">
            No payment transactions yet
          </h2>
          <p className="text-sm text-muted-foreground">
            Verified Stripe transactions will appear here automatically.
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Transaction ID</th>
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Amount</th>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-mono text-xs text-foreground">
                      <span className="inline-block max-w-[190px] truncate">
                        {payment.transactionId}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {orderLinkBase ? (
                        <Link
                          href={`${orderLinkBase}/${payment.orderId}`}
                          className="text-primary hover:underline"
                        >
                          #{payment.orderId.slice(-8)}
                        </Link>
                      ) : (
                        <span className="text-foreground">
                          #{payment.orderId.slice(-8)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-semibold text-primary">
                      {formatBDT(payment.amount)}
                    </td>
                    <td className="px-4 py-3 capitalize text-foreground">
                      {payment.method}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getPaymentStatusVariant(payment.status)}>
                        {payment.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(payment.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
