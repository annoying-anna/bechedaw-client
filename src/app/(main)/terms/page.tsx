import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Marketplace terms, buyer protection, seller verification rules, and Stripe refund policies for Bechedaw.com.",
};

const SECTIONS = [
  {
    title: "1. Marketplace Eligibility & Accounts",
    body: "Members may register as Buyers (active immediately) or Sellers (pending admin approval). Users are responsible for maintaining accurate profile information and keeping their credentials secure. Self-registration as an administrator is strictly prohibited.",
  },
  {
    title: "2. Seller Verification & Conduct",
    body: "Before publishing any listing, sellers must receive admin approval through registration review or the Become a Seller application flow. Misrepresented business details, counterfeit items, or repeated complaints may result in suspension or permanent account bans.",
  },
  {
    title: "3. Moderated Listings",
    body: "All submitted listings begin in a pending state and undergo moderation before appearing publicly. Listings must accurately describe item condition (new, like-new, used, or refurbished), pricing in BDT, category, location, and genuine photos.",
  },
  {
    title: "4. Orders & Secure Payments",
    body: "All online payments are processed exclusively through Stripe Checkout with server-side amount lookup and verification. Duplicate payments against the same order are blocked. If an item sells concurrently before a second payment completes, the second payment is automatically refunded.",
  },
  {
    title: "5. Delivery, Cancellations & Refunds",
    body: "Buyers may cancel their own unpaid pending orders at any time. Once paid and confirmed, sellers mark orders as shipped and buyers confirm delivery. Refund disputes on paid orders are reviewed and processed by platform administrators via Stripe.",
  },
  {
    title: "6. Authentic Reviews",
    body: "Only verified buyers with a delivered order may submit one rating and review per order. Fraudulent, abusive, or harassing reviews may be removed by administrators to protect community trust.",
  },
  {
    title: "7. AI Shopping Assistant",
    body: "Bechedaw Assistant provides recommendations strictly grounded in active marketplace data. Always verify product details, condition, and checkout totals on the listing and order pages before completing a purchase.",
  },
];

export default function TermsPage() {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 space-y-2">
        <Badge variant="outline">Legal &amp; Safety</Badge>
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Terms &amp; Conditions
        </h1>
        <p className="text-sm text-muted-foreground">
          Last updated: December 2026 &middot; Guidelines for safe buying and
          selling on Bechedaw.com.
        </p>
      </div>

      <div className="space-y-4">
        {SECTIONS.map((section) => (
          <Card key={section.title} className="space-y-2 p-6">
            <h2 className="text-lg font-semibold text-foreground">
              {section.title}
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              {section.body}
            </p>
          </Card>
        ))}
      </div>
    </section>
  );
}
