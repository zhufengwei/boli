"use client";

import { CompanyProfile } from "@/components/home/CompanyProfile";
import { ContactSection } from "@/components/home/ContactSection";
import { FactorySection } from "@/components/home/FactorySection";
import { Hero } from "@/components/home/Hero";
import { MarketsSection } from "@/components/home/MarketsSection";
import { ProductCollections } from "@/components/home/ProductCollections";
import { QualitySection } from "@/components/home/QualitySection";

export function HomePage() {
  return (
    <div className="home-page">
      <Hero />
      <CompanyProfile />
      <ProductCollections />
      <FactorySection />
      <QualitySection />
      <MarketsSection />
      <ContactSection />
    </div>
  );
}
