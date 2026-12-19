import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function UserProfilePage() {
  return (
    <RoutePlaceholder
      section="User Dashboard"
      title="Profile Settings"
      description="Update your name, profile image, phone number, and address."
      route="/dashboard/user/profile"
    />
  );
}
