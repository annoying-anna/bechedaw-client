import { Suspense } from "react";
import { UserOrderDetailsView } from "@/components/dashboard/user/UserOrderDetailsView";
import { Skeleton } from "@/components/ui/skeleton";

interface SellerPurchaseDetailsPageProps {
  params: Promise<{ id: string }>;
}

async function SellerPurchaseDetailsContent({
  params,
}: SellerPurchaseDetailsPageProps) {
  const { id } = await params;
  return (
    <UserOrderDetailsView
      orderId={id}
      backHref="/dashboard/seller/purchases"
    />
  );
}

export default function SellerPurchaseDetailsPage({
  params,
}: SellerPurchaseDetailsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      }
    >
      <SellerPurchaseDetailsContent params={params} />
    </Suspense>
  );
}
