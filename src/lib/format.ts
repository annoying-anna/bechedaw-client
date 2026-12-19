import type { ListingCondition, UserRole } from "@/types";

export function formatBDT(amount: number): string {
  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
}

export function slugifyCategory(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatConditionLabel(condition: ListingCondition): string {
  switch (condition) {
    case "new":
      return "Brand New";
    case "like-new":
      return "Like New";
    case "refurbished":
      return "Refurbished";
    case "used":
    default:
      return "Used";
  }
}

export function getDashboardPathByRole(role?: UserRole): string {
  switch (role) {
    case "admin":
      return "/dashboard/admin";
    case "seller":
      return "/dashboard/seller";
    case "user":
    default:
      return "/dashboard/user";
  }
}

export function getOrdersPathByRole(role?: UserRole): string {
  if (role === "seller") return "/dashboard/seller/purchases";
  if (role === "admin") return "/dashboard/admin/orders";
  return "/dashboard/user/orders";
}

export function getProfilePathByRole(role?: UserRole): string {
  if (role === "seller") return "/dashboard/seller/profile";
  return "/dashboard/user/profile";
}
