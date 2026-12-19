import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PaymentCancelView } from "@/components/checkout/PaymentCancelView";
import { Card } from "@/components/ui/card";

export default function PaymentCancelPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <Card className="mx-auto max-w-lg p-10 text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
          </Card>
        }
      >
        <ProtectedRoute>
          <PaymentCancelView />
        </ProtectedRoute>
      </Suspense>
    </section>
  );
}
