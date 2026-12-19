import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { PaymentSuccessView } from "@/components/checkout/PaymentSuccessView";
import { Card } from "@/components/ui/card";

export default function PaymentSuccessPage() {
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
          <PaymentSuccessView />
        </ProtectedRoute>
      </Suspense>
    </section>
  );
}
