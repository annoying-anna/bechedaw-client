import { Suspense } from "react";
import { UserOrderDetailsView } from "@/components/dashboard/user/UserOrderDetailsView";
import { Skeleton } from "@/components/ui/skeleton";

interface UserOrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

async function UserOrderDetailsContent({ params }: UserOrderDetailsPageProps) {
  const { id } = await params;
  return <UserOrderDetailsView orderId={id} />;
}

export default function UserOrderDetailsPage({
  params,
}: UserOrderDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <UserOrderDetailsContent params={params} />
    </Suspense>
  );
}
