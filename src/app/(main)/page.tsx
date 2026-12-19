import {
  HeroSection,
  HowItWorksSection,
  MarketplaceHomeDynamic,
  SellerCtaSection,
  TestimonialsSection,
  WhyChooseSection,
} from "@/components/home/HomeSections";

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
