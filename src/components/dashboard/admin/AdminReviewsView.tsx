"use client";

import { useDashboardLoad } from "@/lib/useDashboardLoad";

import { useCallback, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { PaginationControls } from "@/components/listings/PaginationControls";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/services/api";
import type { Review } from "@/types";

export function AdminReviewsView() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<Review[]>(
        `/reviews/admin/all?page=${page}&limit=20`,
        { auth: true }
      );
      setReviews(Array.isArray(res.data) ? res.data : []);
      setTotalPages(res.meta?.totalPages ?? 1);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not load reviews."
      );
    } finally {
      setLoading(false);
    }
  }, [page]);

  useDashboardLoad(loadReviews);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/reviews/${deleteTarget._id}`, {
        method: "DELETE",
        auth: true,
      });
      toast.success("Review removed.");
      setDeleteTarget(null);
      await loadReviews();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove review."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Manage Reviews
        </h1>
        <p className="text-sm text-muted-foreground">
          Moderate buyer feedback and remove abusive or fraudulent reviews.
        </p>
      </div>

      {loading ? (
        <Card className="space-y-3 p-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </Card>
      ) : reviews.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-2 border-dashed p-14 text-center">
          <Star className="h-8 w-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No reviews found.</p>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <Card key={review._id} className="flex flex-col gap-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={
                          i < review.rating
                            ? "h-4 w-4 fill-amber-400 text-amber-400"
                            : "h-4 w-4 text-muted-foreground/30"
                        }
                      />
                    ))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm leading-6 text-foreground">
                  {review.comment}
                </p>
                <div className="mt-auto flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                  <span className="font-mono">
                    Listing #{review.listingId.slice(-6)} · User #
                    {review.reviewerId.slice(-6)}
                  </span>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => setDeleteTarget(review)}
                    className="h-7 gap-1 px-2 text-xs"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <PaginationControls
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete review?"
        description="Permanently remove this buyer review from the platform?"
        confirmLabel="Delete Review"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
