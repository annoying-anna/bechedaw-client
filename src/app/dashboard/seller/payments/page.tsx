import { UserPaymentsView } from "@/components/dashboard/user/UserPaymentsView";

export default function SellerPaymentsPage() {
  return (
    <UserPaymentsView
      endpoint="/payments/my-sales"
      title="My Payments"
      subtitle="Verified Stripe payment transactions received for your sales."
      orderLinkBase={null}
    />
  );
}
