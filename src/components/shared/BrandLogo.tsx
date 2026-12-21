import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
}

export function BrandLogo({
  className,
  compact = false,
  inverted = false,
}: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-2.5 font-semibold tracking-tight transition-transform hover:-translate-y-0.5",
        inverted ? "text-paper" : "text-ink",
        className
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 shrink-0 -rotate-3 items-center justify-center rounded-[10px] border-2 bg-sunflower text-ink transition-transform group-hover:rotate-0",
          inverted
            ? "border-paper shadow-[2px_2px_0px_#FFB703]"
            : "border-ink shadow-[3px_3px_0px_#14110F]"
        )}
      >
        <ShoppingBag className="h-5 w-5 stroke-[2.25]" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-extrabold tracking-tight">
            Bechedaw
            <span className={inverted ? "text-sunflower" : "text-tomato"}>
              .com
            </span>
          </span>
          <span
            className={cn(
              "text-[10px] font-bold uppercase tracking-wider",
              inverted ? "text-paper/75" : "text-muted-foreground"
            )}
          >
            Bazaar Marketplace
          </span>
        </span>
      )}
    </Link>
  );
}
