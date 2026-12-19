import { UserOrdersView } from "@/components/dashboard/user/UserOrdersView";

export default function SellerPurchasesPage() {
  return (
    <UserOrdersView
      endpoint="/orders/my-orders"
      title="My Purchases"
      subtitle="Orders you placed as a buyer on Bechedaw.com."
      detailsBasePath="/dashboard/seller/purchases"
    />
  );
}
