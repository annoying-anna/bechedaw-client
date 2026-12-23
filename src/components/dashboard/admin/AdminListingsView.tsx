"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import Link from "next/link";
import { useCallback, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Package,
  Search,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { getListingStatusVariant } from "@/components/dashboard/statusBadges";
import { PaginationControls } from "@/components/listings/PaginationControls";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Listing, ListingStatus } from "@/types";

export function AdminListingsView() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"" | ListingStatus>("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "15",
        sort,
      });
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);

      const res = await apiFetch<Listing[]>(
        `/listings/admin/all?${qs.toString()}`,
        { auth: true }
      );
      setListings(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load listings."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, sort, status]);

  useDashboardLoad(loadListings);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput);
  };

  const handleModeration = async (
    listingId: string,
    nextStatus: "approved" | "rejected"
  ) => {
    setBusyId(listingId);
    try {
      await apiFetch(`/listings/${listingId}/status`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ status: nextStatus }),
      });
      toast.success(`Listing ${nextStatus}. Seller has been notified.`);
      await loadListings();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update listing status."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleFeature = async (listing: Listing) => {
    setBusyId(listing._id);
    try {
      await apiFetch(`/listings/${listing._id}/feature`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ isFeatured: !listing.isFeatured }),
      });
      toast.success(
        listing.isFeatured ? "Removed from featured." : "Marked as featured."
      );
      await loadListings();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not toggle featured flag."
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget._id);
    try {
      await apiFetch(`/listings/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Listing removed safely.");
      setDeleteTarget(null);
      await loadListings();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove listing."
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Listings
        </h1>
        <p className="text-sm text-muted-foreground">
          Approve or reject pending listings, highlight featured deals, and
          remove inappropriate posts.
        </p>
      </div>

      <Card className="p-4">
        <form
          onSubmit={handleSearch}
          className="flex flex-wrap items-center gap-2"
        >
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search title or description..."
              className="pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as "" | ListingStatus);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="active">Active</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
          </select>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price Low–High</option>
            <option value="price_desc">Price High–Low</option>
            <option value="popular">Most Viewed</option>
          </select>
          <Button type="submit">Apply</Button>
        </form>
      </Card>

      {loading ? (
        <Card className="space-y-3 p-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </Card>
      ) : listings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-14 text-center">
          <Package className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No listings found.</p>
        </Card>
      ) : (
        <>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Listing</th>
                    <th className="px-4 py-3 font-semibold">Price</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Featured</th>
                    <th className="px-4 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {listings.map((item) => {
                    const isBusy = busyId === item._id;
                    return (
                      <tr key={item._id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-11 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                              {item.images?.[0] ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.images[0]}
                                  alt={item.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                  <Package className="h-4 w-4 text-muted-foreground" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0">
                              <Link
                                href={`/listings/${item._id}`}
                                className="line-clamp-1 font-medium text-foreground hover:text-primary"
                              >
                                {item.title}
                              </Link>
                              <p className="text-xs text-muted-foreground">
                                {item.location} &middot; {item.views} views
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold text-primary">
                          {formatBDT(item.price)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={getListingStatusVariant(item.status)}>
                            {item.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            size="sm"
                            variant={item.isFeatured ? "default" : "outline"}
                            disabled={isBusy}
                            onClick={() => void handleToggleFeature(item)}
                            className="h-8 gap-1 px-2.5 text-xs"
                          >
                            <Star
                              className={
                                item.isFeatured ? "h-3.5 w-3.5 fill-current" : "h-3.5 w-3.5"
                              }
                            />
                            {item.isFeatured ? "Featured" : "Feature"}
                          </Button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            {item.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleModeration(item._id, "approved")
                                  }
                                  className="h-8 gap-1 px-2.5 text-xs"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  disabled={isBusy}
                                  onClick={() =>
                                    void handleModeration(item._id, "rejected")
                                  }
                                  className="h-8 gap-1 px-2.5 text-xs"
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Reject
                                </Button>
                              </>
                            )}
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(item)}
                              className="h-8 gap-1 px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Remove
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

          <PaginationControls
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove listing?"
        description={`Remove "${deleteTarget?.title || ""}" from the marketplace? If orders reference it, it will be archived safely.`}
        confirmLabel="Remove"
        loading={Boolean(deleteTarget && busyId === deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
