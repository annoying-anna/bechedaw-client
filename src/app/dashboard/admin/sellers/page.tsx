import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function AdminSellersPage() {
  return (
    <RoutePlaceholder
      section="Admin Dashboard"
      title="Manage Sellers"
      description="Review seller applications, approve/reject/suspend sellers, and inspect sales."
      route="/dashboard/admin/sellers"
    />
  );
}
