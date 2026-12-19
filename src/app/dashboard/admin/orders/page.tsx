import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function AdminOrdersPage() {
  return (
    <RoutePlaceholder
      section="Admin Dashboard"
      title="Manage Orders"
      description="Monitor platform orders, filter by status/date, and handle refunds."
      route="/dashboard/admin/orders"
    />
  );
}
