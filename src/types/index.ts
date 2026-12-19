export type UserRole = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  data?: T;
}
