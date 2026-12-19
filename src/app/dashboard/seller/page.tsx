import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function SellerDashboardPage() {
  return (
    <RoutePlaceholder
      section="Seller Dashboard"
      title="Seller Dashboard"
      description="Overview of active/pending/sold listings, orders received, sales revenue, and pending shipments."
      route="/dashboard/seller"
    />
  );
}
