import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function UserDashboardPage() {
  return (
    <RoutePlaceholder
      section="User Dashboard"
      title="User Dashboard"
      description="Overview of orders placed, total spent, wishlist count, recent orders, and reviews."
      route="/dashboard/user"
    />
  );
}
