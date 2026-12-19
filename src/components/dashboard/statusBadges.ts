import type { OrderStatus, PaymentStatus } from "@/types";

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
