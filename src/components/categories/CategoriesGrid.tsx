"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, LayoutGrid } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { slugifyCategory } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { Category } from "@/types";

export function CategoriesGrid() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    apiFetch<Category[]>("/categories")
      .then((res) => {
        if (!active) return;
        setCategories(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (!active) return;
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Could not load categories right now."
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
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="overflow-hidden">
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="space-y-2 p-5">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (errorMsg || categories.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center gap-3 border-dashed px-6 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <LayoutGrid className="h-6 w-6" />
        </span>
        <h3 className="text-base font-semibold text-foreground">
          {errorMsg ? "Unable to load categories" : "No active categories yet"}
        </h3>
        <p className="max-w-md text-sm text-muted-foreground">
          {errorMsg ||
            "Run the backend seed script to populate Electronics, Furniture, Vehicles, Books, Fashion, and Home Appliances."}
        </p>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((cat) => (
        <Link
          key={cat._id}
          href={`/categories/${slugifyCategory(cat.name)}`}
          className="group block h-full"
        >
          <Card className="flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
            <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image}
                alt={cat.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold tracking-tight text-foreground group-hover:text-primary">
                  {cat.name}
                </h2>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
              </div>
              <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
                {cat.description}
              </p>
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
