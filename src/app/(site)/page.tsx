import type { Metadata } from "next";
import { fetchHomeProperties } from "@/lib/db/public";
import { HeroSection } from "@/components/home/HeroSection";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { PropertyCategories } from "@/components/home/PropertyCategories";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { LocationHighlights } from "@/components/home/LocationHighlights";
import { HowItWorks } from "@/components/home/HowItWorks";
import { OwnerCTA } from "@/components/home/OwnerCTA";
import { ContactBanner } from "@/components/home/ContactBanner";

export const metadata: Metadata = {
  title: "Nilam Realty Holdings | Verified Properties in Sri Lanka",
  description:
    "Nilam Realty Holdings helps buyers and owners discover verified lands, homes, commercial properties, and estates across Sri Lanka.",
};

export default async function HomePage() {
  const properties = await fetchHomeProperties(6);
  const heroProperty = properties.find((p) => p.isFeatured) ?? properties[0] ?? null;

  return (
    <>
      <HeroSection heroProperty={heroProperty} />
      <FeaturedProperties properties={properties} />
      <PropertyCategories />
      <WhyChooseUs />
      <LocationHighlights />
      <HowItWorks />
      <OwnerCTA />
      <ContactBanner />
    </>
  );
}
