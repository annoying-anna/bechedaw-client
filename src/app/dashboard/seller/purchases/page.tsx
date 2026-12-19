import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function SellerPurchasesPage() {
  return (
    <RoutePlaceholder
      section="Seller Dashboard"
      title="My Purchases"
      description="Track orders placed by this seller account as a buyer."
      route="/dashboard/seller/purchases"
    />
  );
}
