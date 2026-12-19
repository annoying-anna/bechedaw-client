"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  CheckCircle2,
  ExternalLink,
  Package,
  ShoppingBag,
  Store,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import {
  getListingStatusVariant,
  getOrderStatusVariant,
  getPaymentStatusVariant,
} from "@/components/dashboard/statusBadges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type {
  Listing,
  Order,
  SellerApplication,
  SellerStatus,
  UserProfile,
} from "@/types";

export function AdminSellersView() {
  const [tab, setTab] = useState<"applications" | "sellers">("applications");

  // Applications tab
  const [appStatus, setAppStatus] = useState<"" | SellerStatus>("pending");
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);

  // Sellers tab
  const [sellerFilter, setSellerFilter] = useState<"" | SellerStatus>("");
  const [sellers, setSellers] = useState<UserProfile[]>([]);
  const [loadingSellers, setLoadingSellers] = useState(false);

  // Actions
  const [busy, setBusy] = useState(false);
  const [reviewTarget, setReviewTarget] = useState<{
    app: SellerApplication;
    decision: "approved" | "rejected";
  } | null>(null);
  const [banTarget, setBanTarget] = useState<UserProfile | null>(null);

  // Seller detail modal
  const [inspectSeller, setInspectSeller] = useState<UserProfile | null>(null);
  const [sellerListings, setSellerListings] = useState<Listing[]>([]);
  const [sellerSales, setSellerSales] = useState<Order[]>([]);
  const [loadingInspect, setLoadingInspect] = useState(false);

  const loadApplications = useCallback(async () => {
    setLoadingApps(true);
    try {
      const qs = appStatus ? `?status=${appStatus}` : "";
      const res = await apiFetch<SellerApplication[]>(
        `/seller-applications${qs}`,
        { auth: true }
      );
      setApplications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load applications."
      );
    } finally {
      setLoadingApps(false);
    }
  }, [appStatus]);

  const loadSellers = useCallback(async () => {
    setLoadingSellers(true);
    try {
      const qs = new URLSearchParams({ role: "seller", limit: "50" });
      if (sellerFilter) qs.set("sellerStatus", sellerFilter);
      const res = await apiFetch<UserProfile[]>(`/users?${qs.toString()}`, {
        auth: true,
      });
      setSellers(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load sellers."
      );
    } finally {
      setLoadingSellers(false);
    }
  }, [sellerFilter]);

  useEffect(() => {
    if (tab === "applications") void loadApplications();
    else void loadSellers();
  }, [loadApplications, loadSellers, tab]);

  const handleReview = async () => {
    if (!reviewTarget) return;
    setBusy(true);
    try {
      await apiFetch(`/seller-applications/${reviewTarget.app._id}/review`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: reviewTarget.decision }),
      });
      toast.success(`Seller application ${reviewTarget.decision}.`);
      setReviewTarget(null);
      await loadApplications();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not review application."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleBanToggle = async () => {
    if (!banTarget) return;
    setBusy(true);
    try {
      const id = String(banTarget._id || banTarget.id || "");
      await apiFetch(`/users/${id}/ban`, {
        method: "PATCH",
        auth: true,
      });
      toast.success(
        banTarget.isBanned ? "Seller restored." : "Seller suspended/banned."
      );
      setBanTarget(null);
      await loadSellers();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update seller status."
      );
    } finally {
      setBusy(false);
    }
  };

  const openSellerInspect = async (seller: UserProfile) => {
    setInspectSeller(seller);
    setLoadingInspect(true);
    const sid = String(seller._id || seller.id || "");
    try {
      const [lr, or] = await Promise.all([
        apiFetch<Listing[]>(
          `/listings/admin/all?sellerId=${encodeURIComponent(sid)}&limit=20`,
          { auth: true }
        ),
        apiFetch<Order[]>(
          `/orders/admin/all?sellerId=${encodeURIComponent(sid)}&limit=20`,
          { auth: true }
        ),
      ]);
      setSellerListings(Array.isArray(lr.data) ? lr.data : []);
      setSellerSales(Array.isArray(or.data) ? or.data : []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load seller activity."
      );
    } finally {
      setLoadingInspect(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Sellers
        </h1>
        <p className="text-sm text-muted-foreground">
          Review pending seller applications, manage approved sellers, and
          inspect listings and sales.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <Button
          size="sm"
          variant={tab === "applications" ? "default" : "outline"}
          onClick={() => setTab("applications")}
        >
          Seller Applications
        </Button>
        <Button
          size="sm"
          variant={tab === "sellers" ? "default" : "outline"}
          onClick={() => setTab("sellers")}
        >
          All Sellers
        </Button>
      </div>

      {tab === "applications" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["pending", "approved", "rejected", ""] as const).map((s) => (
              <Button
                key={s || "all"}
                size="sm"
                variant={appStatus === s ? "secondary" : "ghost"}
                onClick={() => setAppStatus(s)}
                className="capitalize"
              >
                {s || "All"}
              </Button>
            ))}
          </div>

          {loadingApps ? (
            <Card className="space-y-3 p-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </Card>
          ) : applications.length === 0 ? (
            <Card className="border-dashed p-14 text-center text-sm text-muted-foreground">
              No {appStatus || ""} seller applications found.
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {applications.map((app) => (
                <Card key={app._id} className="flex flex-col gap-3 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-foreground">
                        {app.businessName}
                      </h2>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        Applicant ID: {app.userId}
                      </p>
                    </div>
                    <Badge
                      variant={
                        app.status === "approved"
                          ? "success"
                          : app.status === "rejected"
                            ? "destructive"
                            : "warning"
                      }
                      className="capitalize"
                    >
                      {app.status}
                    </Badge>
                  </div>

                  <p className="text-sm leading-6 text-muted-foreground">
                    {app.businessDescription}
                  </p>

                  <a
                    href={app.nidOrDocument}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-fit items-center gap-1.5 text-xs font-medium text-primary hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View Verification Document
                  </a>

                  {app.status === "pending" && (
                    <div className="mt-auto flex gap-2 border-t border-border pt-3">
                      <Button
                        size="sm"
                        onClick={() =>
                          setReviewTarget({ app, decision: "approved" })
                        }
                        className="flex-1 gap-1.5"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() =>
                          setReviewTarget({ app, decision: "rejected" })
                        }
                        className="flex-1 gap-1.5"
                      >
                        <XCircle className="h-4 w-4" />
                        Reject
                      </Button>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(["", "approved", "pending", "rejected"] as const).map((s) => (
              <Button
                key={s || "all"}
                size="sm"
                variant={sellerFilter === s ? "secondary" : "ghost"}
                onClick={() => setSellerFilter(s)}
                className="capitalize"
              >
                {s || "All"}
              </Button>
            ))}
          </div>

          {loadingSellers ? (
            <Card className="space-y-3 p-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </Card>
          ) : sellers.length === 0 ? (
            <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-14 text-center">
              <Store className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No sellers found.</p>
            </Card>
          ) : (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Seller</th>
                      <th className="px-4 py-3 font-semibold">Business</th>
                      <th className="px-4 py-3 font-semibold">Approval</th>
                      <th className="px-4 py-3 font-semibold">Account</th>
                      <th className="px-4 py-3 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {sellers.map((s) => {
                      const sid = String(s._id || s.id || "");
                      return (
                        <tr key={sid} className="hover:bg-muted/20">
                          <td className="px-4 py-3">
                            <p className="font-medium text-foreground">
                              {s.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {s.email}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {s.businessName || "—"}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                s.sellerStatus === "approved"
                                  ? "success"
                                  : s.sellerStatus === "rejected"
                                    ? "destructive"
                                    : "warning"
                              }
                              className="capitalize"
                            >
                              {s.sellerStatus || "pending"}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={s.isBanned ? "destructive" : "success"}
                            >
                              {s.isBanned ? "Suspended" : "Active"}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => void openSellerInspect(s)}
                                className="h-8 gap-1 px-2.5 text-xs"
                              >
                                <Package className="h-3.5 w-3.5" />
                                Activity
                              </Button>
                              <Button
                                size="sm"
                                variant={s.isBanned ? "outline" : "destructive"}
                                onClick={() => setBanTarget(s)}
                                className="h-8 gap-1 px-2.5 text-xs"
                              >
                                <Ban className="h-3.5 w-3.5" />
                                {s.isBanned ? "Restore" : "Suspend"}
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
        </div>
      )}

      {/* Seller Listings & Sales Modal */}
      {inspectSeller && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <Card className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
              <div>
                <h2 className="text-lg font-semibold text-foreground">
                  {inspectSeller.businessName || inspectSeller.name}
                </h2>
                <p className="text-xs text-muted-foreground">
                  {inspectSeller.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectSeller(null)}
                aria-label="Close modal"
                className="rounded-md p-1 text-muted-foreground hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto">
              {loadingInspect ? (
                <Skeleton className="h-40 w-full" />
              ) : (
                <>
                  <div className="space-y-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                      <Package className="h-4 w-4 text-primary" />
                      Listings ({sellerListings.length})
                    </h3>
                    {sellerListings.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No listings yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-border rounded-lg border border-border">
                        {sellerListings.map((l) => (
                          <div
                            key={l._id}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                          >
                            <span className="truncate font-medium">
                              {l.title}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-primary">
                                {formatBDT(l.price)}
                              </span>
                              <Badge variant={getListingStatusVariant(l.status)}>
                                {l.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                      <ShoppingBag className="h-4 w-4 text-primary" />
                      Sales Orders ({sellerSales.length})
                    </h3>
                    {sellerSales.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No sales orders yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-border rounded-lg border border-border">
                        {sellerSales.map((o) => (
                          <div
                            key={o._id}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                          >
                            <span className="font-mono">#{o._id.slice(-8)}</span>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-primary">
                                {formatBDT(o.amount)}
                              </span>
                              <Badge
                                variant={getPaymentStatusVariant(
                                  o.paymentStatus
                                )}
                              >
                                {o.paymentStatus}
                              </Badge>
                              <Badge variant={getOrderStatusVariant(o.status)}>
                                {o.status}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(reviewTarget)}
        variant={
          reviewTarget?.decision === "approved" ? "default" : "destructive"
        }
        title={
          reviewTarget?.decision === "approved"
            ? "Approve seller application?"
            : "Reject seller application?"
        }
        description={
          reviewTarget?.decision === "approved"
            ? `Grant "${reviewTarget?.app.businessName || ""}" approved seller permissions to publish listings.`
            : `Reject the application for "${reviewTarget?.app.businessName || ""}". The applicant will be notified.`
        }
        confirmLabel={
          reviewTarget?.decision === "approved" ? "Approve" : "Reject"
        }
        loading={busy}
        onCancel={() => setReviewTarget(null)}
        onConfirm={() => void handleReview()}
      />

      <ConfirmDialog
        open={Boolean(banTarget)}
        variant={banTarget?.isBanned ? "default" : "destructive"}
        title={
          banTarget?.isBanned ? "Restore seller account?" : "Suspend seller?"
        }
        description={`Confirm account status update for ${banTarget?.name || ""}.`}
        confirmLabel={banTarget?.isBanned ? "Restore" : "Suspend"}
        loading={busy}
        onCancel={() => setBanTarget(null)}
        onConfirm={() => void handleBanToggle()}
      />
    </div>
  );
}
