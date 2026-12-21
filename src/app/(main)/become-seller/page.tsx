import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { BecomeSellerView } from "@/components/seller/BecomeSellerView";

export const metadata: Metadata = {
  title: "Become a Seller",
  description:
    "Apply for a verified seller account on Bechedaw.com to list pre-owned items and manage sales.",
};

export default function BecomeSellerPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl space-y-2">
        <Badge variant="info">Seller Onboarding</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Become a Verified Seller
        </h1>
        <p className="text-sm text-muted-foreground sm:text-base">
          Reach serious local buyers with moderated listings, Stripe payments,
          and a dedicated seller dashboard.
        </p>
      </div>

      <BecomeSellerView />
    </section>
  );
}
