import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  Geist_Mono,
  Hind_Siliguri,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { Toaster } from "sonner";
import { BechedawAssistant } from "@/components/ai/BechedawAssistant";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { ServerWakeupBanner } from "@/components/shared/ServerWakeupBanner";
import "./globals.css";

const displayFont = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const bodyFont = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const banglaFont = Hind_Siliguri({
  variable: "--font-bangla",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://bechedaw-client-pi.vercel.app"
  ),
  title: {
    default: "Bechedaw.com — Community Buy & Sell Marketplace",
    template: "%s | Bechedaw.com",
  },
  description:
    "Bangladesh's trusted community marketplace for buying and selling verified pre-owned goods with moderated listings, Stripe checkout, and buyer reviews.",
  openGraph: {
    type: "website",
    siteName: "Bechedaw.com",
    title: "Bechedaw.com — Community Buy & Sell Marketplace",
    description:
      "Buy and sell verified pre-owned electronics, furniture, vehicles, books, fashion, and home appliances safely.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bechedaw.com — Community Buy & Sell Marketplace",
    description:
      "Verified sellers, moderated listings, Stripe-backed payments, and AI-assisted discovery.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${displayFont.variable} ${bodyFont.variable} ${banglaFont.variable} ${geistMono.variable} min-h-screen bg-background text-foreground antialiased`}
      >
        <AuthProvider>
          <ServerWakeupBanner />
          {children}
          <BechedawAssistant />
          <Toaster position="top-right" richColors closeButton />
        </AuthProvider>
      </body>
    </html>
  );
}
