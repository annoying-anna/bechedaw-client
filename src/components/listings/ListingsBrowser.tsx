"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PackageSearch, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ListingCard, ListingCardSkeleton } from "@/components/shared/ListingCard";
import { slugifyCategory } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Category, Listing } from "@/types";
import { ListingFilters, type ListingFilterValues } from "./ListingFilters";
import { PaginationControls } from "./PaginationControls";

interface ListingsBrowserProps {
  lockedCategorySlug?: string;
  hideCategoryFilter?: boolean;
  pageSize?: number;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
] as const;

export function ListingsBrowser({
  lockedCategorySlug,
  hideCategoryFilter = false,
  pageSize = 12,
}: ListingsBrowserProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [meta, setMeta] = useState({
    page: 1,
    limit: pageSize,
    total: 0,
    totalPages: 1,
  });

  const filters: ListingFilterValues = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      category: lockedCategorySlug || searchParams.get("category") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      condition: searchParams.get("condition") || "",
      location: searchParams.get("location") || "",
    }),
    [lockedCategorySlug, searchParams]
  );

  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  useEffect(() => {
    let active = true;
    apiFetch<Category[]>("/categories")
      .then((res) => {
        if (active && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // Non-blocking fallback
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadListings() {
      setLoading(true);
      setErrorMsg(null);

      const query = new URLSearchParams();
      if (filters.search) query.set("search", filters.search);
      if (filters.category) query.set("category", filters.category);
      if (filters.minPrice) query.set("minPrice", filters.minPrice);
      if (filters.maxPrice) query.set("maxPrice", filters.maxPrice);
      if (filters.condition) query.set("condition", filters.condition);
      if (filters.location) query.set("location", filters.location);
      query.set("sort", sort);
      query.set("page", String(page));
      query.set("limit", String(pageSize));

      try {
        const res = await apiFetch<Listing[]>(`/listings?${query.toString()}`);
        if (!active) return;
        setListings(Array.isArray(res.data) ? res.data : []);
        setMeta({
          page: res.meta?.page ?? page,
          limit: res.meta?.limit ?? pageSize,
          total: res.meta?.total ?? 0,
          totalPages: res.meta?.totalPages ?? 1,
        });
      } catch (err) {
        if (!active) return;
        setListings([]);
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load listings right now."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadListings();
    return () => {
      active = false;
    };
  }, [filters, page, pageSize, sort]);

  const updateUrl = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, val] of Object.entries(updates)) {
        if (lockedCategorySlug && key === "category") continue;
        if (val && val.trim()) {
          params.set(key, val.trim());
        } else {
          params.delete(key);
        }
      }
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: true });
    },
    [lockedCategorySlug, pathname, router, searchParams]
  );

  const handleApplyFilters = (next: ListingFilterValues) => {
    updateUrl({
      search: next.search,
      category: lockedCategorySlug ? undefined : next.category,
      minPrice: next.minPrice,
      maxPrice: next.maxPrice,
      condition: next.condition,
      location: next.location,
      page: "1",
    });
  };

  const handleClearFilters = () => {
    router.push(pathname, { scroll: true });
  };

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat._id, cat.name);
      map.set(slugifyCategory(cat.name), cat.name);
    }
    return map;
  }, [categories]);

  const activeFilterCount = [
    filters.search,
    !hideCategoryFilter ? filters.category : "",
    filters.minPrice,
    filters.maxPrice,
    filters.condition,
    filters.location,
  ].filter(Boolean).length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-24">
          <ListingFilters
            values={filters}
            categories={categories}
            hideCategoryFilter={hideCategoryFilter}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />
        </div>
      </aside>

      {/* Main Results */}
      <div className="space-y-5 lg:col-span-9">
        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Mobile Filter Trigger */}
            <div className="lg:hidden">
              <ListingFilters
                values={filters}
                categories={categories}
                hideCategoryFilter={hideCategoryFilter}
                idPrefix="mobile"
                onApply={handleApplyFilters}
                onClear={handleClearFilters}
              />
            </div>

            <p className="text-sm font-medium text-foreground">
              {loading ? (
                "Loading listings..."
              ) : (
                <>
                  <span className="font-bold text-primary">{meta.total}</span>{" "}
                  {meta.total === 1 ? "listing" : "listings"} found
                </>
              )}
            </p>

            {activeFilterCount > 0 && (
              <Badge variant="info">
                {activeFilterCount} active{" "}
                {activeFilterCount === 1 ? "filter" : "filters"}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="listings-sort"
              className="hidden text-xs font-medium text-muted-foreground sm:inline"
            >
              Sort by
            </label>
            <select
              id="listings-sort"
              value={sort}
              onChange={(e) => updateUrl({ sort: e.target.value, page: "1" })}
              className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </Card>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : errorMsg ? (
          <Card className="flex flex-col items-center justify-center gap-3 border-dashed px-6 py-16 text-center">
            <PackageSearch className="h-8 w-8 text-muted-foreground" />
            <h3 className="text-base font-semibold text-foreground">
              Unable to load listings
            </h3>
            <p className="max-w-md text-sm text-muted-foreground">{errorMsg}</p>
            <Button variant="outline" size="sm" onClick={handleClearFilters}>
              Reset View
            </Button>
          </Card>
        ) : listings.length === 0 ? (
          <Card className="flex flex-col items-center justify-center gap-3 border-dashed px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <PackageSearch className="h-6 w-6" />
            </span>
            <h3 className="text-base font-semibold text-foreground">
              No matching listings found
            </h3>
            <p className="max-w-md text-sm text-muted-foreground">
              Try widening your price range, clearing the search keywords, or
              checking another category.
            </p>
            {activeFilterCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleClearFilters}
                className="gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear All Filters
              </Button>
            )}
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((listing) => (
                <ListingCard
                  key={listing._id}
                  listing={listing}
                  categoryName={categoryNameById.get(listing.categoryId)}
                />
              ))}
            </div>
            <PaginationControls
              page={meta.page}
              totalPages={meta.totalPages}
              onPageChange={(nextPage) =>
                updateUrl({ page: String(nextPage) })
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
