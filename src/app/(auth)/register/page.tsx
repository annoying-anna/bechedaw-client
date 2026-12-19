import { RoutePlaceholder } from "@/components/shared/RoutePlaceholder";

export default function RegisterPage() {
  return (
    <RoutePlaceholder
      section="Auth"
      title="Create an Account"
      description="Register as a Buyer or Seller (Buy or Sell role selection)."
      route="/register"
    />
  );
}
