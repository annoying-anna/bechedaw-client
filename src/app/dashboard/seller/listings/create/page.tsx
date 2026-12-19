import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function CreateListingPage() {
  return (
    <RoutePlaceholder
      section="Seller Dashboard"
      title="Create Listing"
      description="Submit a new product listing for admin approval."
      route="/dashboard/seller/listings/create"
    />
  );
}
