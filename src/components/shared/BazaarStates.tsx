"use client";

import type { ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface BazaarEmptyStateProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function BazaarEmptyState({
  title,
  description,
  action,
}: BazaarEmptyStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 border-dashed bg-card px-6 py-14 text-center">
      <svg
        viewBox="0 0 80 80"
        aria-hidden="true"
        className="h-16 w-16"
      >
        <rect
          x="10"
          y="22"
          width="60"
          height="46"
          rx="10"
          fill="#FFB703"
          stroke="#14110F"
          strokeWidth="3"
        />
        <path
          d="M26 22V16C26 11.5817 29.5817 8 34 8H46C50.4183 8 54 11.5817 54 16V22"
          fill="none"
          stroke="#14110F"
          strokeWidth="3"
        />
        <circle cx="31" cy="41" r="3" fill="#14110F" />
        <circle cx="49" cy="41" r="3" fill="#14110F" />
        <path
          d="M32 54C35 51 45 51 48 54"
          fill="none"
          stroke="#14110F"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
      <div className="space-y-1.5">
        <h3 className="font-display text-lg font-extrabold text-ink">
          {title}
        </h3>
        <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </Card>
  );
}

interface BazaarErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function BazaarErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try Again",
}: BazaarErrorStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 bg-card px-6 py-14 text-center">
      <span className="flex h-12 w-12 -rotate-3 items-center justify-center rounded-[12px] border-2 border-ink bg-tomato text-ink shadow-[3px_3px_0px_#14110F]">
        <AlertTriangle className="h-6 w-6" />
      </span>
      <div className="space-y-1.5">
        <h3 className="font-display text-lg font-extrabold text-ink">
          {title}
        </h3>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      {onRetry && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={onRetry}
          className="gap-1.5"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {retryLabel}
        </Button>
      )}
    </Card>
  );
}
