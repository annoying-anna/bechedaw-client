"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, Send, Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BrandLogo } from "./BrandLogo";

function XSocialIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={className}
    >
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function ZigZagTopEdge() {
  return (
    <div className="w-full overflow-hidden bg-paper leading-none">
      <svg
        viewBox="0 0 1200 24"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-5 w-full text-ink"
      >
        <path
          fill="currentColor"
          d="M0,24 L0,12 L20,0 L40,24 L60,0 L80,24 L100,0 L120,24 L140,0 L160,24 L180,0 L200,24 L220,0 L240,24 L260,0 L280,24 L300,0 L320,24 L340,0 L360,24 L380,0 L400,24 L420,0 L440,24 L460,0 L480,24 L500,0 L520,24 L540,0 L560,24 L580,0 L600,24 L620,0 L640,24 L660,0 L680,24 L700,0 L720,24 L740,0 L760,24 L780,0 L800,24 L820,0 L840,24 L860,0 L880,24 L900,0 L920,24 L940,0 L960,24 L980,0 L1000,24 L1020,0 L1040,24 L1060,0 L1080,24 L1100,0 L1120,24 L1140,0 L1160,24 L1180,0 L1200,12 L1200,24 Z"
        />
      </svg>
    </div>
  );
}

export function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Subscribed! You'll receive marketplace updates soon.");
    setEmail("");
  };

  return (
    <footer className="bg-ink text-paper">
      <ZigZagTopEdge />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo inverted />
            <p className="text-sm leading-6 text-paper/80">
              A verified community marketplace for buying and selling pre-owned
              goods safely — backed by moderated listings, Stripe payments, and
              buyer reviews.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com/bechedaw"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Bechedaw.com on X"
                className="flex h-9 w-9 items-center justify-center rounded-[12px] border-2 border-paper bg-ink text-paper shadow-[2px_2px_0px_#FFB703] transition-transform hover:-translate-y-0.5 hover:bg-sunflower hover:text-ink"
              >
                <XSocialIcon className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com/bechedaw"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Bechedaw.com on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-[12px] border-2 border-paper bg-ink text-paper shadow-[2px_2px_0px_#8ECAE6] transition-transform hover:-translate-y-0.5 hover:bg-sky hover:text-ink"
              >
                <FacebookIcon className="h-4 w-4" />
              </a>
              <a
                href="https://instagram.com/bechedaw"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Bechedaw.com on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-[12px] border-2 border-paper bg-ink text-paper shadow-[2px_2px_0px_#E63946] transition-transform hover:-translate-y-0.5 hover:bg-tomato hover:text-ink"
              >
                <InstagramIcon className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-sunflower">
              Marketplace
            </h3>
            <ul className="space-y-2.5 text-sm text-paper/85">
              <li>
                <Link
                  href="/"
                  className="transition-colors hover:text-sunflower"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/listings"
                  className="transition-colors hover:text-sunflower"
                >
                  Browse Listings
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="transition-colors hover:text-sunflower"
                >
                  Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/become-seller"
                  className="transition-colors hover:text-sunflower"
                >
                  Become a Seller
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Contact */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-sunflower">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-paper/85">
              <li>
                <Link
                  href="/about"
                  className="transition-colors hover:text-sunflower"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-sunflower"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="transition-colors hover:text-sunflower"
                >
                  Terms &amp; Policies
                </Link>
              </li>
            </ul>
            <div className="space-y-1.5 pt-2 text-xs text-paper/75">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-sunflower" />
                support@bechedaw.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-sunflower" />
                +880 1700-000000
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-sunflower" />
                Dhaka, Bangladesh
              </p>
            </div>
          </div>

          {/* Newsletter Ticket */}
          <div className="space-y-4">
            <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-sunflower">
              Bazaar Dispatch
            </h3>
            <div className="relative rounded-[12px] border-2 border-dashed border-sunflower bg-paper/5 p-4">
              <span
                aria-hidden="true"
                className="absolute -left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-ink"
              />
              <span
                aria-hidden="true"
                className="absolute -right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-ink"
              />
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sunflower">
                <Ticket className="h-3.5 w-3.5" />
                Weekly Deals Ticket
              </div>
              <p className="mb-3 text-xs text-paper/80">
                Get verified pre-owned picks and community tips straight to your
                inbox.
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  aria-label="Email address for newsletter"
                  className="h-9 flex-1 border-paper bg-paper text-ink shadow-[2px_2px_0px_#FFB703]"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="icon"
                  aria-label="Subscribe"
                  className="h-9 w-9 border-paper shadow-[2px_2px_0px_#E63946]"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t-2 border-paper/20 pt-6 text-xs text-paper/75 sm:flex-row">
          <p>&copy; 2026 Bechedaw.com. All rights reserved.</p>
          <p>Built for safe, verified community buying &amp; selling.</p>
        </div>
      </div>
    </footer>
  );
}
