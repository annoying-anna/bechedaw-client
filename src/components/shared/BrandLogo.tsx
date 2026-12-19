import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
}

export function BrandLogo({ className, compact = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 font-semibold tracking-tight text-foreground transition-opacity hover:opacity-90",
        className
      )}
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <ShoppingBag className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="text-lg font-bold tracking-tight">
            Bechedaw<span className="text-primary">.com</span>
          </span>
          <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Trusted Marketplace
          </span>
        </span>
      )}
    </Link>
  );
}
