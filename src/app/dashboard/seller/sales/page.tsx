import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function SellerSalesPage() {
  return (
    <RoutePlaceholder
      section="Seller Dashboard"
      title="My Sales"
      description="Manage incoming orders and update shipment status."
      route="/dashboard/seller/sales"
    />
  );
}
