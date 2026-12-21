import type { Metadata } from "next";
import {
  HeroSection,
  HowItWorksSection,
  MarketplaceHomeDynamic,
  SellerCtaSection,
  TestimonialsSection,
  WhyChooseSection,
} from "@/components/home/HomeSections";

export const metadata: Metadata = {
  title: "Bechedaw.com — Buy & Sell Pre-Owned Goods with Real Trust",
  description:
    "Discover verified pre-owned electronics, furniture, vehicles, books, fashion, and home appliances across Bangladesh.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <MarketplaceHomeDynamic />
      <HowItWorksSection />
      <WhyChooseSection />
      <TestimonialsSection />
      <SellerCtaSection />
    </>
  );
}
