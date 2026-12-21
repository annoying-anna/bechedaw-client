import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Create Account",
  description:
    "Register on Bechedaw.com as a buyer or apply as a verified seller.",
};

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <Card className="space-y-4 p-8">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </Card>
      }
    >
      <RegisterForm />
    </Suspense>
  );
}
