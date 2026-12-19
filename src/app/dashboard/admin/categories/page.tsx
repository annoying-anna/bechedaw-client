import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function AdminCategoriesPage() {
  return (
    <RoutePlaceholder
      section="Admin Dashboard"
      title="Manage Categories"
      description="Create, edit, and safely manage marketplace categories."
      route="/dashboard/admin/categories"
    />
  );
}
