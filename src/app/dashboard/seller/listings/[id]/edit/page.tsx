import { Suspense } from "react";
import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

interface EditListingPageProps {
  params: Promise<{ id: string }>;
}

async function EditListingContent({ params }: EditListingPageProps) {
  const { id } = await params;

  return (
    <RoutePlaceholder
      section="Seller Dashboard"
      title="Edit Listing"
      description="Update listing details and images while preserving confirmed order history."
      route={`/dashboard/seller/listings/${id}/edit`}
    />
  );
}

export default function EditListingPage({ params }: EditListingPageProps) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <EditListingContent params={params} />
    </Suspense>
  );
}
