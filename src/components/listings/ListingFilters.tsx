"use client";

import { useState, type FormEvent } from "react";
import { RotateCcw, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { slugifyCategory } from "@/lib/format";
import type { Category, ListingCondition } from "@/types";

export interface ListingFilterValues {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  condition: string;
  location: string;
  isFeatured: boolean;
}

interface ListingFiltersProps {
  values: ListingFilterValues;
  categories: Category[];
  hideCategoryFilter?: boolean;
  idPrefix?: string;
  onApply: (next: ListingFilterValues) => void;
  onClear: () => void;
}

const CONDITIONS: Array<{ value: ListingCondition; label: string }> = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

export function ListingFilters({
  values,
  categories,
  hideCategoryFilter = false,
  idPrefix = "desktop",
  onApply,
  onClear,
}: ListingFiltersProps) {
  const [draft, setDraft] = useState<ListingFilterValues>(values);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [previousValues, setPreviousValues] = useState(values);
  if (previousValues !== values) {
    setPreviousValues(values);
    setDraft(values);
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onApply(draft);
    setMobileOpen(false);
  };

  const handleClear = () => {
    onClear();
    setMobileOpen(false);
  };

  const filterForm = (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label
          htmlFor={`${idPrefix}-filter-search`}
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Search
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id={`${idPrefix}-filter-search`}
            type="search"
            value={draft.search}
            onChange={(e) => setDraft({ ...draft, search: e.target.value })}
            placeholder="Title or keyword..."
            className="pl-9"
          />
        </div>
      </div>

      {!hideCategoryFilter && (
        <div className="space-y-1.5">
          <label
            htmlFor={`${idPrefix}-filter-category`}
            className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          >
            Category
          </label>
          <select
            id={`${idPrefix}-filter-category`}
            value={draft.category}
            onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat._id} value={slugifyCategory(cat.name)}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="space-y-1.5">
        <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Price Range (BDT)
        </span>
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            min={0}
            value={draft.minPrice}
            onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })}
            placeholder="Min ৳"
            aria-label="Minimum price"
          />
          <Input
            type="number"
            min={0}
            value={draft.maxPrice}
            onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })}
            placeholder="Max ৳"
            aria-label="Maximum price"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={`${idPrefix}-filter-condition`}
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Condition
        </label>
        <select
          id={`${idPrefix}-filter-condition`}
          value={draft.condition}
          onChange={(e) => setDraft({ ...draft, condition: e.target.value })}
          className="flex h-10 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Any Condition</option>
          {CONDITIONS.map((cond) => (
            <option key={cond.value} value={cond.value}>
              {cond.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={`${idPrefix}-filter-location`}
          className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
        >
          Location
        </label>
        <Input
          id={`${idPrefix}-filter-location`}
          type="text"
          value={draft.location}
          onChange={(e) => setDraft({ ...draft, location: e.target.value })}
          placeholder="e.g. Dhaka, Chattogram"
        />
      </div>

      <label
        htmlFor={`${idPrefix}-filter-featured`}
        className="flex cursor-pointer items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-primary/40"
      >
        <span className="inline-flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent" />
          Featured Only
        </span>
        <input
          id={`${idPrefix}-filter-featured`}
          type="checkbox"
          checked={draft.isFeatured}
          onChange={(e) =>
            setDraft({ ...draft, isFeatured: e.target.checked })
          }
          className="h-4 w-4 rounded border-input accent-primary"
        />
      </label>

      <div className="flex flex-col gap-2 pt-1">
        <Button type="submit" className="w-full">
          Apply Filters
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={handleClear}
          className="w-full gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear All Filters
        </Button>
      </div>
    </form>
  );

  return (
    <>
      {/* Mobile Filter Toggle */}
      <div className="lg:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={() => setMobileOpen(true)}
          className="gap-2"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </Button>
      </div>

      {/* Desktop Sidebar */}
      <Card className="hidden h-fit p-5 lg:block">
        <div className="mb-4 flex items-center gap-2 border-b border-border pb-3">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">
            Filter Listings
          </h2>
        </div>
        {filterForm}
      </Card>

      {/* Mobile Bottom Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter listings"
        >
          <button
            type="button"
            aria-label="Close filters backdrop"
            className="flex-1"
            onClick={() => setMobileOpen(false)}
          />
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border-t border-border bg-background p-5 shadow-2xl">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-muted" />
            <div className="mb-5 flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">
                  Filter Listings
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close filters"
                className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {filterForm}
          </div>
        </div>
      )}
    </>
  );
}
