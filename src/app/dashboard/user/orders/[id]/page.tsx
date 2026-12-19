import { Suspense } from "react";
import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

interface UserOrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

async function UserOrderDetailsContent({ params }: UserOrderDetailsPageProps) {
  const { id } = await params;

  return (
    <RoutePlaceholder
      section="User Dashboard"
      title="Order Details"
      description="View order timeline, payment status, seller details, and post-delivery actions."
      route={`/dashboard/user/orders/${id}`}
    />
  );
}

export default function UserOrderDetailsPage({
  params,
}: UserOrderDetailsPageProps) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted-foreground">Loading...</div>}>
      <UserOrderDetailsContent params={params} />
    </Suspense>
  );
}
