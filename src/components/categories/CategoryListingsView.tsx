"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ListingsBrowser } from "@/components/listings/ListingsBrowser";
import { slugifyCategory } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Category } from "@/types";

interface CategoryListingsViewProps {
  slug: string;
}

function formatSlugTitle(slug: string): string {
  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

export function CategoryListingsView({ slug }: CategoryListingsViewProps) {
  const [category, setCategory] = useState<Category | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<Category[]>("/categories")
      .then((res) => {
        if (!active || !Array.isArray(res.data)) return;
        const found = res.data.find(
          (cat) => slugifyCategory(cat.name) === slugifyCategory(slug)
        );
        if (found) setCategory(found);
      })
      .catch(() => {
        // Fallback to formatted slug heading
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const title = category?.name || formatSlugTitle(slug);
  const description =
    category?.description ||
    `Explore approved pre-owned listings in ${title}.`;

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2 gap-1.5">
          <Link href="/categories">
            <ArrowLeft className="h-4 w-4" />
            All Categories
          </Link>
        </Button>

        <div className="space-y-2">
          <Badge variant="info">Category</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>
      </div>

      <ListingsBrowser lockedCategorySlug={slug} hideCategoryFilter />
    </section>
  );
}
