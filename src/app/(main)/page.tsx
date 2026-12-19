import {
  HeroSection,
  HowItWorksSection,
  MarketplaceHomeDynamic,
  SellerCtaSection,
  WhyChooseSection,
} from "@/components/home/HomeSections";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <MarketplaceHomeDynamic />
      <HowItWorksSection />
      <WhyChooseSection />
      <SellerCtaSection />
    </>
  );
}
