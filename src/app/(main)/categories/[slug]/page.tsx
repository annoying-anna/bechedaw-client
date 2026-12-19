import { Suspense } from "react";
import { CategoryListingsView } from "@/components/categories/CategoryListingsView";
import { ListingCardSkeleton } from "@/components/shared/ListingCard";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

async function CategoryContent({ params }: CategoryPageProps) {
  const { slug } = await params;
  return <CategoryListingsView slug={slug} />;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        </section>
      }
    >
      <CategoryContent params={params} />
    </Suspense>
  );
}
