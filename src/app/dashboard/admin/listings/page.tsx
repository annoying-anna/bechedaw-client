import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function AdminListingsPage() {
  return (
    <RoutePlaceholder
      section="Admin Dashboard"
      title="Manage Listings"
      description="Moderate pending listings, feature/unfeature items, and remove violations."
      route="/dashboard/admin/listings"
    />
  );
}
