import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function AdminDashboardPage() {
  return (
    <RoutePlaceholder
      section="Admin Dashboard"
      title="Admin Dashboard"
      description="Platform-wide analytics powered by MongoDB aggregation pipelines."
      route="/dashboard/admin"
    />
  );
}
