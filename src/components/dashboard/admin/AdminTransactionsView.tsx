"use client";

import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { getPaymentStatusVariant } from "@/components/dashboard/statusBadges";
import { PaginationControls } from "@/components/listings/PaginationControls";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { PaymentStatus } from "@/types";

interface AdminTransactionRow {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  createdAt: string;
  buyer?: { name?: string; email?: string };
  seller?: { name?: string; businessName?: string; email?: string };
}

export function AdminTransactionsView() {
  const [rows, setRows] = useState<AdminTransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    let active = true;
    apiFetch<AdminTransactionRow[]>(
      `/payments/admin/all?page=${page}&limit=20`,
      { auth: true }
    )
      .then((res) => {
        if (!active) return;
        setRows(Array.isArray(res.data) ? res.data : []);
        setTotalPages(res.meta?.totalPages ?? 1);
      })
      .catch((err) => {
        if (!active) return;
        toast.error(
          err instanceof Error ? err.message : "Could not load transactions."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Transactions
        </h1>
        <p className="text-sm text-muted-foreground">
          Monitor platform-wide Stripe payment records and revenue flow.
        </p>
      </div>

      {loading ? (
        <Card className="space-y-3 p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </Card>
      ) : rows.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-14 text-center">
          <CreditCard className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No transactions recorded yet.
          </p>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Transaction ID</th>
                    <th className="px-4 py-3 font-semibold">Order</th>
                    <th className="px-4 py-3 font-semibold">Buyer</th>
                    <th className="px-4 py-3 font-semibold">Seller</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Method</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {rows.map((tx) => (
                    <tr key={tx._id} className="hover:bg-muted/20">
                      <td className="px-4 py-3 font-mono text-xs">
                        <span className="inline-block max-w-[160px] truncate">
                          {tx.transactionId}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        #{tx.orderId.slice(-8)}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {tx.buyer?.name || "—"}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {tx.seller?.businessName || tx.seller?.name || "—"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-primary">
                        {formatBDT(tx.amount)}
                      </td>
                      <td className="px-4 py-3 capitalize">{tx.method}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getPaymentStatusVariant(tx.status)}>
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <PaginationControls
            page={page}
            totalPages={totalPages}
            onPageChange={(next) => { if (next !== page) { setLoading(true); setPage(next); } }}
          />
        </>
      )}
    </div>
  );
}
