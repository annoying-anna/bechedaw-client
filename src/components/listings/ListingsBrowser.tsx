"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { PackageSearch, RotateCcw, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ListingCard, ListingCardSkeleton } from "@/components/shared/ListingCard";
import { formatBDT, formatConditionLabel, slugifyCategory } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Category, Listing, ListingCondition } from "@/types";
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

const LIMIT_OPTIONS = [12, 24, 36] as const;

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

  const filters: ListingFilterValues = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      category: lockedCategorySlug || searchParams.get("category") || "",
      minPrice: searchParams.get("minPrice") || "",
      maxPrice: searchParams.get("maxPrice") || "",
      condition: searchParams.get("condition") || "",
      location: searchParams.get("location") || "",
      isFeatured: searchParams.get("isFeatured") === "true",
    }),
    [lockedCategorySlug, searchParams]
  );

  const [topSearch, setTopSearch] = useState(filters.search);

  useEffect(() => {
    setTopSearch(filters.search);
  }, [filters.search]);

  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limitParam = Number(searchParams.get("limit"));
  const limit =
    Number.isFinite(limitParam) && limitParam >= 1 && limitParam <= 50
      ? limitParam
      : pageSize;

  const [meta, setMeta] = useState({
    page,
    limit,
    total: 0,
    totalPages: 1,
  });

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
      if (filters.isFeatured) query.set("isFeatured", "true");
      query.set("sort", sort);
      query.set("page", String(page));
      query.set("limit", String(limit));

      try {
        const res = await apiFetch<Listing[]>(`/listings?${query.toString()}`);
        if (!active) return;
        setListings(Array.isArray(res.data) ? res.data : []);
        setMeta({
          page: res.meta?.page ?? page,
          limit: res.meta?.limit ?? limit,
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
  }, [filters, limit, page, sort]);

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
      // Keep page and limit in URL query string for refresh & sharing
      if (!params.has("page")) params.set("page", String(page));
      if (!params.has("limit")) params.set("limit", String(limit));

      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: true });
    },
    [limit, lockedCategorySlug, page, pathname, router, searchParams]
  );

  const handleApplyFilters = (next: ListingFilterValues) => {
    updateUrl({
      search: next.search,
      category: lockedCategorySlug ? undefined : next.category,
      minPrice: next.minPrice,
      maxPrice: next.maxPrice,
      condition: next.condition,
      location: next.location,
      isFeatured: next.isFeatured ? "true" : undefined,
      page: "1",
      limit: String(limit),
    });
  };

  const handleTopSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    updateUrl({ search: topSearch, page: "1", limit: String(limit) });
  };

  const handleClearFilters = () => {
    router.push(`${pathname}?page=1&limit=${limit}`, { scroll: true });
  };

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) {
      map.set(cat._id, cat.name);
      map.set(slugifyCategory(cat.name), cat.name);
    }
    return map;
  }, [categories]);

  const activeChips: Array<{ key: string; label: string }> = [];
  if (filters.search) {
    activeChips.push({ key: "search", label: `Search: "${filters.search}"` });
  }
  if (!hideCategoryFilter && filters.category) {
    activeChips.push({
      key: "category",
      label: `Category: ${categoryNameById.get(filters.category) || filters.category}`,
    });
  }
  if (filters.minPrice) {
    activeChips.push({
      key: "minPrice",
      label: `Min: ${formatBDT(Number(filters.minPrice))}`,
    });
  }
  if (filters.maxPrice) {
    activeChips.push({
      key: "maxPrice",
      label: `Max: ${formatBDT(Number(filters.maxPrice))}`,
    });
  }
  if (filters.condition) {
    activeChips.push({
      key: "condition",
      label: `Condition: ${formatConditionLabel(filters.condition as ListingCondition)}`,
    });
  }
  if (filters.location) {
    activeChips.push({
      key: "location",
      label: `Location: ${filters.location}`,
    });
  }
  if (filters.isFeatured) {
    activeChips.push({ key: "isFeatured", label: "Featured Only" });
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Desktop Left Filter Sidebar */}
      <aside className="hidden lg:col-span-3 lg:block">
        <div className="sticky top-28">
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
      <div className="space-y-4 lg:col-span-9">
        {/* Top Bar: Search, Count, Sort & Limit */}
        <Card className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Mobile Bottom Drawer Trigger */}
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
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <form
                onSubmit={handleTopSearchSubmit}
                className="relative w-48 sm:w-56"
              >
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  value={topSearch}
                  onChange={(e) => setTopSearch(e.target.value)}
                  placeholder="Search listings..."
                  aria-label="Search listings"
                  className="h-9 pl-9 text-sm"
                />
              </form>

              <select
                id="listings-sort"
                aria-label="Sort listings"
                value={sort}
                onChange={(e) =>
                  updateUrl({
                    sort: e.target.value,
                    page: "1",
                    limit: String(limit),
                  })
                }
                className="h-9 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                id="listings-limit"
                aria-label="Results per page"
                value={String(limit)}
                onChange={(e) =>
                  updateUrl({ limit: e.target.value, page: "1" })
                }
                className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {LIMIT_OPTIONS.map((opt) => (
                  <option key={opt} value={String(opt)}>
                    {opt} / page
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <span className="text-xs font-medium text-muted-foreground">
                Active filters:
              </span>
              {activeChips.map((chip) => (
                <Badge
                  key={chip.key}
                  variant="secondary"
                  className="gap-1.5 py-1 pl-2.5 pr-1.5 text-xs"
                >
                  <span>{chip.label}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateUrl({ [chip.key]: undefined, page: "1" })
                    }
                    aria-label={`Remove ${chip.label}`}
                    className="rounded-full p-0.5 text-muted-foreground hover:bg-background hover:text-foreground"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="h-7 gap-1 px-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <RotateCcw className="h-3 w-3" />
                Clear all
              </Button>
            </div>
          )}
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
            {activeChips.length > 0 && (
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
                updateUrl({ page: String(nextPage), limit: String(limit) })
              }
            />
          </>
        )}
      </div>
    </div>
  );
}
