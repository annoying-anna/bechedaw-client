import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function NotFoundPage() {
  return (
    <RoutePlaceholder
      section="404"
      title="Page Not Found"
      description="The page you are looking for does not exist or may have been moved."
      route="/404"
    />
  );
}
