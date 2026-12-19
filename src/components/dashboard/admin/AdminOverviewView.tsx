"use client";

import { useEffect, useState } from "react";
import {
  CreditCard,
  Package,
  ShoppingCart,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";

interface AdminAnalyticsData {
  users: {
    totalAccounts: number;
    totalUsers: number;
    totalSellers: number;
    pendingSellers: number;
    approvedSellers: number;
    rejectedSellers: number;
    bannedUsers: number;
  };
  listings: {
    total: number;
    active: number;
    pending: number;
    sold: number;
    rejected: number;
  };
  orders: {
    totalOrders: number;
    paidOrders: number;
    totalRevenue: number;
    pendingOrders: number;
    deliveredOrders: number;
    refundedOrders: number;
  };
  totalRevenue: number;
  monthlyListingTrends: Array<{ period: string; count: number }>;
  monthlyOrderTrends: Array<{
    period: string;
    orders: number;
    revenue: number;
  }>;
  popularCategories: Array<{
    categoryId: string | null;
    categoryName: string;
    listingCount: number;
  }>;
  sellerApplications: {
    counts: {
      total: number;
      pending: number;
      approved: number;
      rejected: number;
    };
  };
}

export function AdminOverviewView() {
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<AdminAnalyticsData>("/analytics/admin", { auth: true })
      .then((res) => {
        if (!active) return;
        setData(res.data ?? null);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load platform analytics."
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Admin Overview
        </h1>
        <p className="text-sm text-muted-foreground">
          Platform-wide metrics generated directly from MongoDB aggregation
          pipelines.
        </p>
      </div>

      {errorMsg && (
        <Card className="border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {errorMsg}
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Users (Buyers)"
          value={data?.users.totalUsers ?? 0}
          helper={`${data?.users.totalAccounts ?? 0} total accounts · ${data?.users.bannedUsers ?? 0} banned`}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Total Sellers"
          value={data?.users.totalSellers ?? 0}
          helper={`${data?.users.approvedSellers ?? 0} approved · ${data?.users.pendingSellers ?? 0} pending`}
          icon={<Store className="h-5 w-5" />}
        />
        <StatCard
          label="Total Listings"
          value={data?.listings.total ?? 0}
          helper={`${data?.listings.active ?? 0} active · ${data?.listings.pending ?? 0} pending · ${data?.listings.sold ?? 0} sold`}
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Total Orders"
          value={data?.orders.totalOrders ?? 0}
          helper={`${data?.orders.paidOrders ?? 0} paid · ${data?.orders.deliveredOrders ?? 0} delivered`}
          icon={<ShoppingCart className="h-5 w-5" />}
        />
        <StatCard
          label="Total Revenue"
          value={formatBDT(data?.totalRevenue ?? 0)}
          helper="Verified paid orders"
          icon={<CreditCard className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Seller Apps"
          value={data?.sellerApplications.counts.pending ?? 0}
          helper={`${data?.sellerApplications.counts.total ?? 0} total applications`}
          icon={<UserCheck className="h-5 w-5" />}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4 space-y-0.5">
            <h2 className="text-base font-semibold text-foreground">
              Monthly Order &amp; Revenue Trends
            </h2>
            <p className="text-xs text-muted-foreground">
              Revenue (BDT) from verified paid orders by month
            </p>
          </div>
          {(data?.monthlyOrderTrends?.length ?? 0) === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              No order trend data yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.monthlyOrderTrends ?? []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="period" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip
                    formatter={(value, name) =>
                      name === "revenue"
                        ? [formatBDT(Number(value ?? 0)), "Revenue"]
                        : [Number(value ?? 0), "Orders"]
                    }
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

        <Card className="p-6">
          <div className="mb-4 space-y-0.5">
            <h2 className="text-base font-semibold text-foreground">
              Monthly Listing Trends
            </h2>
            <p className="text-xs text-muted-foreground">
              New listings submitted each month
            </p>
          </div>
          {(data?.monthlyListingTrends?.length ?? 0) === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              No listing trend data yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data?.monthlyListingTrends ?? []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                  <XAxis dataKey="period" fontSize={12} />
                  <YAxis allowDecimals={false} fontSize={12} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#d97706"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Popular Categories */}
      <Card className="p-6">
        <div className="mb-4 space-y-0.5">
          <h2 className="text-base font-semibold text-foreground">
            Most Popular Categories
          </h2>
          <p className="text-xs text-muted-foreground">
            Listing volume grouped by category via $lookup
          </p>
        </div>
        {(data?.popularCategories?.length ?? 0) === 0 ? (
          <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
            No categorized listings yet.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.popularCategories ?? []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="categoryName" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar
                  dataKey="listingCount"
                  name="Listings"
                  fill="#0284c7"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
}
