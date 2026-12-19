import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function SellerListingsPage() {
  return (
    <RoutePlaceholder
      section="Seller Dashboard"
      title="My Listings"
      description="Manage, edit, and monitor status and views of your listings."
      route="/dashboard/seller/listings"
    />
  );
}
