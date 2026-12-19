import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function AdminTransactionsPage() {
  return (
    <RoutePlaceholder
      section="Admin Dashboard"
      title="Manage Transactions"
      description="Inspect payment transactions and monitor platform revenue."
      route="/dashboard/admin/transactions"
    />
  );
}
