import Link from "next/link";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/shared/BrandLogo";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-muted/30">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Branding Panel (desktop) */}
        <aside className="hidden flex-col justify-between rounded-2xl border border-primary/15 bg-primary p-10 text-primary-foreground shadow-lg lg:col-span-5 lg:flex lg:min-h-[600px]">
          <div className="space-y-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary-foreground/85 transition-colors hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Bechedaw.com
            </Link>

            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Community Marketplace
              </span>
              <h1 className="text-3xl font-bold tracking-tight">
                Trade pre-owned goods with total confidence.
              </h1>
              <p className="text-sm leading-6 text-primary-foreground/85">
                Access moderated listings, verified seller tools, Stripe-backed
                payments, and honest post-delivery reviews from one account.
              </p>
            </div>
          </div>

          <ul className="space-y-3 border-t border-white/15 pt-6 text-sm text-primary-foreground/90">
            {[
              "Admin-approved sellers & moderated listings",
              "Secure server-verified Stripe payments",
              "Real-time order tracking & notifications",
              "AI-powered shopping assistant",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* Right Form Card */}
        <main className="mx-auto w-full max-w-md lg:col-span-7 lg:max-w-lg">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <BrandLogo />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-primary"
            >
              <ArrowLeft className="h-4 w-4" />
              Home
            </Link>
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
