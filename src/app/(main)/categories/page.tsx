import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { CategoriesGrid } from "@/components/categories/CategoriesGrid";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse active pre-owned marketplace categories including Electronics, Furniture, Vehicles, Books, Fashion, and Home Appliances.",
};

export default function CategoriesPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-2">
        <Badge variant="info">Departments</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Browse by Category
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Explore pre-owned items organized into verified marketplace
          categories.
        </p>
      </div>

      <CategoriesGrid />
    </section>
  );
}
