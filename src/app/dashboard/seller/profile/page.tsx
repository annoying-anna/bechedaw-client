import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function SellerProfilePage() {
  return (
    <RoutePlaceholder
      section="Seller Dashboard"
      title="Seller Profile"
      description="Manage business name, description, contact info, and profile image."
      route="/dashboard/seller/profile"
    />
  );
}
