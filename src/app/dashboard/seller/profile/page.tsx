import { ProfileSettingsView } from "@/components/dashboard/ProfileSettingsView";

export default function SellerProfilePage() {
  return (
    <ProfileSettingsView
      includeBusinessFields
      title="Seller Profile"
      subtitle="Manage your personal contact information and public business details."
    />
  );
}
