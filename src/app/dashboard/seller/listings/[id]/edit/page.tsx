import { Suspense } from "react";
import { ListingForm } from "@/components/dashboard/seller/ListingForm";
import { Skeleton } from "@/components/ui/skeleton";

interface EditListingPageProps {
  params: Promise<{ id: string }>;
}

async function EditListingContent({ params }: EditListingPageProps) {
  const { id } = await params;
  return <ListingForm mode="edit" listingId={id} />;
}

export default function EditListingPage({ params }: EditListingPageProps) {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl space-y-4">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      }
    >
      <EditListingContent params={params} />
    </Suspense>
  );
}
