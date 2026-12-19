import { Suspense } from "react";
import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

interface ListingDetailsPageProps {
  params: Promise<{ id: string }>;
}

async function ListingDetailsContent({ params }: ListingDetailsPageProps) {
  const { id } = await params;

  return (
    <RoutePlaceholder
      section="Marketplace"
      title="Listing Details"
      description="View full product details, seller info, condition, reviews, and checkout action."
      route={`/listings/${id}`}
    />
  );
}

export default function ListingDetailsPage({ params }: ListingDetailsPageProps) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <ListingDetailsContent params={params} />
    </Suspense>
  );
}
