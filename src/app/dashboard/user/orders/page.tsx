import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function UserOrdersPage() {
  return (
    <RoutePlaceholder
      section="User Dashboard"
      title="My Orders"
      description="Track orders, download receipts, confirm delivery, and leave reviews."
      route="/dashboard/user/orders"
    />
  );
}
