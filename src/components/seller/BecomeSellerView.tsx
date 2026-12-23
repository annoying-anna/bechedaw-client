"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Store,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUploadInput } from "@/components/shared/ImageUploadInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/services/api";
import type { SellerApplication } from "@/types";

const applicationSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(120),
  businessDescription: z
    .string()
    .trim()
    .min(10, "Please describe what you plan to sell (min 10 characters)")
    .max(1000),
  nidOrDocument: z.url(
    "Please provide a valid URL or upload your NID / verification document"
  ),
});

const BENEFITS = [
  {
    title: "Verified Seller Badge",
    description:
      "Earn buyer trust immediately with an admin-verified seller account.",
    icon: ShieldCheck,
  },
  {
    title: "Seller Analytics Dashboard",
    description:
      "Track active/pending/sold listings, incoming orders, and monthly revenue.",
    icon: TrendingUp,
  },
  {
    title: "Protected Stripe Payouts",
    description:
      "Skip cash-on-delivery risks with verified online order confirmations.",
    icon: Store,
  },
];

export function BecomeSellerView({ compact = false }: { compact?: boolean }) {
  const { user, isLoading: authLoading } = useAuth();
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [loadedEmail, setLoadedEmail] = useState<string>();
  const loadingApps = user?.role === "user" && loadedEmail !== user.email;

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user || user.role !== "user") return;
    let active = true;


    apiFetch<SellerApplication[]>("/seller-applications/me", { auth: true })
      .then((res) => {
        if (!active) return;
        setApplications(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        // Non-blocking fallback
      })
      .finally(() => {
        if (active) setLoadedEmail(user.email);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = applicationSchema.safeParse({
      businessName,
      businessDescription,
      nidOrDocument,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const res = await apiFetch<SellerApplication>("/seller-applications", {
        method: "POST",
        auth: true,
        body: JSON.stringify(parsed.data),
      });
      if (res.data) {
        setApplications((prev) => [res.data!, ...prev]);
      }
      setBusinessName("");
      setBusinessDescription("");
      setNidOrDocument("");
      toast.success(
        "Seller application submitted! An admin will review it shortly."
      );
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loadingApps) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  // Already an approved seller
  if (user?.role === "seller" && user.sellerStatus === "approved") {
    return (
      <Card className="mx-auto max-w-xl space-y-4 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <Badge variant="success">Approved Seller</Badge>
        <h2 className="text-2xl font-bold text-foreground">
          You&apos;re already a verified seller!
        </h2>
        <p className="text-sm text-muted-foreground">
          Head over to your Seller Dashboard to publish new listings and manage
          sales.
        </p>
        <div className="pt-2">
          <Button asChild className="gap-2">
            <Link href="/dashboard/seller">
              Go to Seller Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Card>
    );
  }

  // Registered directly as seller (pending/rejected)
  if (user?.role === "seller") {
    const isRejected = user.sellerStatus === "rejected";
    return (
      <Card className="mx-auto max-w-xl space-y-4 p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
          {isRejected ? (
            <ShieldAlert className="h-7 w-7" />
          ) : (
            <Clock className="h-7 w-7" />
          )}
        </div>
        <Badge variant={isRejected ? "destructive" : "warning"}>
          {isRejected ? "Seller Rejected" : "Seller Pending Approval"}
        </Badge>
        <h2 className="text-2xl font-bold text-foreground">
          {isRejected
            ? "Seller verification was rejected"
            : "Your seller account is awaiting review"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isRejected
            ? "Please contact support if you would like your account re-evaluated."
            : "An administrator will review your account shortly. Once approved, you'll be able to create listings."}
        </p>
      </Card>
    );
  }

  // Admin account
  if (user?.role === "admin") {
    return (
      <Card className="mx-auto max-w-xl space-y-4 p-8 text-center">
        <Badge variant="info">Administrator</Badge>
        <h2 className="text-xl font-bold">Admin accounts manage sellers</h2>
        <Button asChild>
          <Link href="/dashboard/admin/sellers">Manage Seller Applications</Link>
        </Button>
      </Card>
    );
  }

  const latestApp = applications[0];
  const hasPendingApp = applications.some((app) => app.status === "pending");

  return (
    <div className="space-y-10">
      {!compact && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <Card key={benefit.title} className="space-y-2.5 p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold text-foreground">
                  {benefit.title}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {benefit.description}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {!user ? (
        <Card className="flex flex-col items-center justify-center gap-4 border-primary/20 bg-primary/5 p-10 text-center">
          <h2 className="text-2xl font-bold text-foreground">
            Ready to start selling?
          </h2>
          <p className="max-w-lg text-sm text-muted-foreground">
            Create a seller account directly or sign in to your existing buyer
            account to submit a verification application.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <Button asChild size="lg" className="gap-2">
              <Link href="/register?role=seller">
                Register as Seller
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/login?redirect=/become-seller">Sign In</Link>
            </Button>
          </div>
        </Card>
      ) : hasPendingApp && latestApp ? (
        <Card className="mx-auto max-w-2xl space-y-4 p-8">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-bold text-foreground">
              Application Under Review
            </h2>
            <Badge variant="warning">Pending</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            You already have a pending seller application. An admin will approve
            or reject it shortly.
          </p>
          <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-4 text-sm">
            <p>
              <span className="font-medium text-foreground">Business Name:</span>{" "}
              <span className="text-muted-foreground">
                {latestApp.businessName}
              </span>
            </p>
            <p>
              <span className="font-medium text-foreground">Description:</span>{" "}
              <span className="text-muted-foreground">
                {latestApp.businessDescription}
              </span>
            </p>
          </div>
        </Card>
      ) : (
        <Card className="mx-auto max-w-2xl space-y-6 p-6 sm:p-8">
          {latestApp?.status === "rejected" && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              Your previous application for{" "}
              <strong>{latestApp.businessName}</strong> was rejected. You may
              update your details and submit a new application below.
            </div>
          )}

          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">
              Seller Verification Application
            </h2>
            <p className="text-sm text-muted-foreground">
              Provide your business details and a valid NID or verification
              document URL (or upload PNG, JPEG, WEBP, or PDF).
            </p>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="seller-business-name"
                className="text-sm font-medium text-foreground"
              >
                Business Name
              </label>
              <Input
                id="seller-business-name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Dhaka Pre-Owned Hub"
              />
              {errors.businessName && (
                <p className="text-xs text-destructive">{errors.businessName}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="seller-business-desc"
                className="text-sm font-medium text-foreground"
              >
                Business Description
              </label>
              <textarea
                id="seller-business-desc"
                rows={4}
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Tell us what kinds of pre-owned items you sell..."
                className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {errors.businessDescription && (
                <p className="text-xs text-destructive">
                  {errors.businessDescription}
                </p>
              )}
            </div>

            <ImageUploadInput
              id="seller-nid-doc"
              label="NID / Verification Document"
              value={nidOrDocument}
              onChange={setNidOrDocument}
              acceptPdf
              placeholder="https://example.com/nid-document.pdf"
              helperText="Upload PNG, JPEG, WEBP, or PDF (max 5MB) or paste a hosted link."
            />
            {errors.nidOrDocument && (
              <p className="text-xs text-destructive">{errors.nidOrDocument}</p>
            )}

            <Button type="submit" disabled={submitting} className="w-full gap-2">
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Store className="h-4 w-4" />
              )}
              {submitting ? "Submitting..." : "Submit Seller Application"}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
