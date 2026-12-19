import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function AdminReviewsPage() {
  return (
    <RoutePlaceholder
      section="Admin Dashboard"
      title="Manage Reviews"
      description="Review and remove abusive or fraudulent buyer feedback."
      route="/dashboard/admin/reviews"
    />
  );
}
