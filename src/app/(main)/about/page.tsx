import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn how Bechedaw.com builds trust in pre-owned commerce through verified sellers, moderated listings, and Stripe checkout.",
};
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Store,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const TRUST_PILLARS = [
  {
    title: "Verified Seller Onboarding",
    description:
      "Every seller registers or applies with business details and verification documents, then waits for admin approval before publishing listings.",
    icon: ShieldCheck,
  },
  {
    title: "Moderated Listings",
    description:
      "Listings enter a pending queue and must be reviewed by moderators before appearing in search results or the homepage.",
    icon: CheckCircle2,
  },
  {
    title: "Protected Online Payments",
    description:
      "Stripe checkout replaces risky manual transfers. Prices are verified strictly on the backend and duplicate payments are blocked.",
    icon: CreditCard,
  },
  {
    title: "AI-Assisted Discovery",
    description:
      "Bechedaw Assistant helps buyers find real listings matching budget, condition, and city without inventing unavailable items.",
    icon: Sparkles,
  },
];

const ROLES = [
  {
    title: "Buyers (Users)",
    points: [
      "Browse moderated pre-owned goods with structured filters",
      "Save favorites to a wishlist for later",
      "Pay safely online and track order progress",
      "Leave verified reviews after delivery",
    ],
    icon: Users,
  },
  {
    title: "Approved Sellers",
    points: [
      "Publish and manage pre-owned inventory",
      "Track incoming orders, shipments, and monthly revenue",
      "Retain full buyer capabilities on the same account",
      "Build credibility through verified buyer ratings",
    ],
    icon: Store,
  },
  {
    title: "Platform Admins",
    points: [
      "Approve or reject seller applications and new listings",
      "Manage categories, users, orders, and Stripe refunds",
      "Remove abusive reviews and ban fraudulent accounts",
      "Monitor live platform analytics via aggregation pipelines",
    ],
    icon: ShieldCheck,
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      {/* Intro */}
      <section className="max-w-3xl space-y-4">
        <Badge variant="info">About Bechedaw.com</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Rebuilding trust in local pre-owned commerce.
        </h1>
        <p className="text-base leading-7 text-muted-foreground sm:text-lg">
          Informal social media buy-and-sell groups make it hard to verify
          sellers, compare prices, or pay safely. Bechedaw.com replaces that
          chaos with a structured, moderated, role-based community marketplace
          designed for transparent transactions.
        </p>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: "Stakeholder Roles", value: "3 Roles" },
          { label: "Listing Moderation", value: "Admin Reviewed" },
          { label: "Payment Security", value: "Stripe Verified" },
          { label: "Smart Search", value: "AI + Filters" },
        ].map((stat) => (
          <Card key={stat.label} className="p-5">
            <p className="text-2xl font-bold text-primary">{stat.value}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {stat.label}
            </p>
          </Card>
        ))}
      </section>

      {/* Trust Pillars */}
      <section className="space-y-6">
        <div className="space-y-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Our Trust &amp; Verification Model
          </h2>
          <p className="text-sm text-muted-foreground">
            Every workflow on Bechedaw.com is intentionally gated for safety.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Card key={pillar.title} className="flex gap-4 p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {pillar.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Ecosystem */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Built for Three Stakeholders
        </h2>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <Card key={role.title} className="flex h-full flex-col gap-4 p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-semibold text-foreground">
                    {role.title}
                  </h3>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {role.points.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <Card className="flex flex-col items-start justify-between gap-4 border-primary/20 bg-primary/5 p-8 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-foreground">
            Join the Bechedaw.com community
          </h2>
          <p className="text-sm text-muted-foreground">
            Explore verified deals or apply to become an approved seller today.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/listings">Browse Listings</Link>
          </Button>
          <Button asChild className="gap-1.5">
            <Link href="/register?role=seller">
              Start Selling
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
