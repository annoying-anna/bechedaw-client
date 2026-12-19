import { Suspense } from "react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { CheckoutView } from "@/components/checkout/CheckoutView";
import { Skeleton } from "@/components/ui/skeleton";

interface CheckoutPageProps {
  params: Promise<{ listingId: string }>;
}

async function CheckoutContent({ params }: CheckoutPageProps) {
  const { listingId } = await params;
  return (
    <ProtectedRoute>
      <CheckoutView listingId={listingId} />
    </ProtectedRoute>
  );
}

export default function CheckoutPage({ params }: CheckoutPageProps) {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-5xl space-y-6 px-4 py-10">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </section>
      }
    >
      <CheckoutContent params={params} />
    </Suspense>
  );
}
