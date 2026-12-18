"use client";

import { CompanyProfile } from "@/components/home/CompanyProfile";
import { ContactSection } from "@/components/home/ContactSection";
import { FactorySection } from "@/components/home/FactorySection";
import { FeaturedProducts } from "@/components/home/FeaturedProducts";
import { Hero } from "@/components/home/Hero";
import { MarketsSection } from "@/components/home/MarketsSection";
import { ProductCollections } from "@/components/home/ProductCollections";
import { QualitySection } from "@/components/home/QualitySection";
import type { CmsProduct } from "@/lib/site-content";

export function HomePage({
  products = [],
  featuredProducts = [],
}: {
  products?: CmsProduct[];
  featuredProducts?: CmsProduct[];
}) {
  return (
    <div className="home-page">
      <Hero products={products} />
      <CompanyProfile />
      <ProductCollections products={products} />
      <FeaturedProducts products={featuredProducts} />
      <FactorySection />
      <QualitySection />
      <MarketsSection />
      <ContactSection />
    </div>
  );
}
