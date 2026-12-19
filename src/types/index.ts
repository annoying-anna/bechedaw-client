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

export interface UserProfile {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  profileImage?: string;
  image?: string | null;
  phone?: string;
  address?: string;
  role: UserRole;
  sellerStatus?: SellerStatus | null;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  wishlist?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  createdAt: string;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  _id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  _id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  gatewayResponse?: Record<string, unknown>;
  createdAt: string;
  order?: Order;
}

export interface Review {
  _id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface RatingSummary {
  averageRating: number;
  totalReviews: number;
  reviews: Review[];
}

export interface SellerApplication {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerStatus;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}
