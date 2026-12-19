import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function UserReviewsPage() {
  return (
    <RoutePlaceholder
      section="User Dashboard"
      title="My Reviews"
      description="View submitted reviews and review eligible delivered orders."
      route="/dashboard/user/reviews"
    />
  );
}
