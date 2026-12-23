"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Edit, Package, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { getListingStatusVariant } from "@/components/dashboard/statusBadges";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBDT } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Listing } from "@/types";

export function SellerListingsView() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Listing[]>("/listings/my-listings", {
        auth: true,
      });
      setListings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load your listings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useDashboardLoad(loadListings);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await apiFetch<{ archived?: boolean }>(
        `/listings/${deleteTarget._id}`,
        {
          method: "DELETE",
          auth: true,
        }
      );
      toast.success(
        res.data?.archived
          ? "Listing archived safely to preserve existing order history."
          : "Listing deleted successfully."
      );
      setDeleteTarget(null);
      await loadListings();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not delete listing."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            My Listings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your products, monitor views, and track approval status.
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/dashboard/seller/listings/create">
            <PlusCircle className="h-4 w-4" />
            Create Listing
          </Link>
        </Button>
      </div>

      {loading ? (
        <Card className="space-y-3 p-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </Card>
      ) : listings.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 border-dashed p-14 text-center">
          <Package className="h-8 w-8 text-muted-foreground" />
          <h2 className="text-base font-semibold text-foreground">
            No listings yet
          </h2>
          <p className="text-sm text-muted-foreground">
            Publish your first pre-owned item to start reaching verified buyers.
          </p>
          <Button asChild size="sm" className="gap-1.5">
            <Link href="/dashboard/seller/listings/create">
              <PlusCircle className="h-4 w-4" />
              Create Listing
            </Link>
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Listing</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Views</th>
                  <th className="px-4 py-3 font-semibold">Created</th>
                  <th className="px-4 py-3 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map((item) => (
                  <tr key={item._id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                          {item.images?.[0] ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.images[0]}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                              <Package className="h-4 w-4" />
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
                            {item.location}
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
                    <td className="px-4 py-3 text-muted-foreground">
                      {item.views}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          className="h-8 gap-1 px-2.5 text-xs"
                        >
                          <Link
                            href={`/dashboard/seller/listings/${item._id}/edit`}
                          >
                            <Edit className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteTarget(item)}
                          className="h-8 gap-1 px-2.5 text-xs"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete listing?"
        description={`Are you sure you want to delete "${deleteTarget?.title || ""}"? If existing orders reference this listing, it will be archived safely to preserve order history.`}
        confirmLabel="Delete Listing"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
