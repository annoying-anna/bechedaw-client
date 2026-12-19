import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function UnauthorizedPage() {
  return (
    <RoutePlaceholder
      section="403"
      title="Unauthorized Access"
      description="You do not have permission to view this page. Sign in with an authorized account."
      route="/unauthorized"
    />
  );
}
