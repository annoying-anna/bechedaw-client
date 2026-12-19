import type { ListingStatus, OrderStatus, PaymentStatus } from "@/types";

export function getListingStatusVariant(
  status: ListingStatus
): "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info" {
  switch (status) {
    case "approved":
    case "active":
      return "success";
    case "pending":
      return "warning";
    case "sold":
      return "info";
    case "rejected":
      return "destructive";
    default:
      return "secondary";
  }
}

export function getOrderStatusVariant(
  status: OrderStatus
): "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info" {
  switch (status) {
    case "delivered":
      return "success";
    case "shipped":
    case "confirmed":
      return "info";
    case "pending":
      return "warning";
    case "cancelled":
    case "refunded":
      return "destructive";
    default:
      return "secondary";
  }
}

export function getPaymentStatusVariant(
  status: PaymentStatus
): "default" | "secondary" | "outline" | "destructive" | "success" | "warning" | "info" {
  switch (status) {
    case "paid":
      return "success";
    case "pending":
      return "warning";
    case "unpaid":
      return "outline";
    case "failed":
    case "refunded":
      return "destructive";
    default:
      return "secondary";
  }
}
