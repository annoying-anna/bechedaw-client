import { BecomeSellerView } from "@/components/seller/BecomeSellerView";

export default function UserBecomeSellerPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Become a Seller
        </h1>
        <p className="text-sm text-muted-foreground">
          Upgrade your account to publish moderated listings and sell safely.
        </p>
      </div>
      <BecomeSellerView compact />
    </div>
  );
}
