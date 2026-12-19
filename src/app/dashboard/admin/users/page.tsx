import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function AdminUsersPage() {
  return (
    <RoutePlaceholder
      section="Admin Dashboard"
      title="Manage Users"
      description="Search users, view order history, ban/unban, and promote users to sellers."
      route="/dashboard/admin/users"
    />
  );
}
