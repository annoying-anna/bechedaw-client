import { Suspense } from "react";
import { ListingDetailsView } from "@/components/listings/ListingDetailsView";
import { Skeleton } from "@/components/ui/skeleton";

interface ListingDetailsPageProps {
  params: Promise<{ id: string }>;
}

async function ListingDetailsContent({ params }: ListingDetailsPageProps) {
  const { id } = await params;
  return <ListingDetailsView id={id} />;
}

export default function ListingDetailsPage({ params }: ListingDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-8 w-32" />
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <Skeleton className="aspect-[4/3] rounded-2xl lg:col-span-7" />
            <Skeleton className="h-96 rounded-2xl lg:col-span-5" />
          </div>
        </section>
      }
    >
      <ListingDetailsContent params={params} />
    </Suspense>
  );
}
