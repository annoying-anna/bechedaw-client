"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  CreditCard,
  Package,
  PlusCircle,
  ShoppingBag,
  Truck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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

interface SellerAnalyticsData {
  listings: {
    total: number;
    active: number;
    pending: number;
    sold: number;
    rejected: number;
  };
  totalOrdersReceived: number;
  totalSalesRevenue: number;
  pendingShipments: number;
  monthlyRevenueTrend: Array<{
    period: string;
    revenue: number;
    orders: number;
  }>;
  recentOrders: Array<{
    _id: string;
    amount: number;
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    createdAt: string;
    listing?: { _id: string; title: string };
    buyer?: { _id: string; name: string; email: string };
  }>;
}

const STATUS_COLORS = {
  Active: "#0f766e",
  Pending: "#d97706",
  Sold: "#0284c7",
  Rejected: "#dc2626",
};

export function SellerOverviewView() {
  const [data, setData] = useState<SellerAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<SellerAnalyticsData>("/analytics/seller", { auth: true })
      .then((res) => {
        if (!active) return;
        setData(res.data ?? null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load seller analytics."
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  const listingStatusData = [
    { name: "Active", count: data?.listings.active ?? 0 },
    { name: "Pending", count: data?.listings.pending ?? 0 },
    { name: "Sold", count: data?.listings.sold ?? 0 },
    { name: "Rejected", count: data?.listings.rejected ?? 0 },
  ];

  const hasListingsData = listingStatusData.some((d) => d.count > 0);
  const revenueData = data?.monthlyRevenueTrend ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Seller Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Monitor your inventory, incoming sales, and monthly revenue trend.
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/dashboard/seller/listings/create">
            <PlusCircle className="h-4 w-4" />
            Create Listing
          </Link>
        </Button>
      </div>

      {errorMsg && (
        <Card className="border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {errorMsg}
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Listings"
          value={data?.listings.total ?? 0}
          helper={`${data?.listings.active ?? 0} active · ${data?.listings.pending ?? 0} pending · ${data?.listings.sold ?? 0} sold`}
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Orders Received"
          value={data?.totalOrdersReceived ?? 0}
          icon={<ShoppingBag className="h-5 w-5" />}
        />
        <StatCard
          label="Total Sales Revenue"
          value={formatBDT(data?.totalSalesRevenue ?? 0)}
          helper="Paid orders only"
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Shipments"
          value={data?.pendingShipments ?? 0}
          helper="Paid & awaiting dispatch"
          icon={<Truck className="h-5 w-5" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className="p-6 xl:col-span-7">
          <div className="mb-4 space-y-0.5">
            <h2 className="text-base font-semibold text-foreground">
              Monthly Revenue Trend
            </h2>
            <p className="text-xs text-muted-foreground">
              Revenue (BDT) from verified paid orders by month
            </p>
          </div>
          {revenueData.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              No paid sales data yet to chart.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="period" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip
                    formatter={(value) => [
                      formatBDT(Number(value ?? 0)),
                      "Revenue",
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="#0f766e"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card className="p-6 xl:col-span-5">
          <div className="mb-4 space-y-0.5">
            <h2 className="text-base font-semibold text-foreground">
              Listing Status Breakdown
            </h2>
            <p className="text-xs text-muted-foreground">
              Current inventory distribution across statuses
            </p>
          </div>
          {!hasListingsData ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              Create listings to see status breakdown.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={listingStatusData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {listingStatusData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          STATUS_COLORS[
                            entry.name as keyof typeof STATUS_COLORS
                          ]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-foreground">
            Recent Orders
          </h2>
          <Button asChild variant="ghost" size="sm" className="gap-1">
            <Link href="/dashboard/seller/sales">
              View All Sales
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {!data || data.recentOrders.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
            No orders received yet.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {data.recentOrders.map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {order.listing?.title || `Order #${order._id.slice(-6)}`}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.buyer?.name || "Buyer"} &middot;{" "}
                    {new Date(order.createdAt).toLocaleDateString()} &middot;{" "}
                    <span className="font-semibold text-primary">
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
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
