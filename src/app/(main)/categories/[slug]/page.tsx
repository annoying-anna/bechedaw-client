import { Suspense } from "react";
import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

async function CategoryContent({ params }: CategoryPageProps) {
  const { slug } = await params;

  return (
    <RoutePlaceholder
      section="Marketplace"
      title="Category Listings"
      description="Browse approved listings filtered by the selected category."
      route={`/categories/${slug}`}
    />
  );
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
