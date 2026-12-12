"use client";

import { LandingNav } from "@/components/landing/landing-nav";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingFeatureGrid } from "@/components/landing/landing-feature-grid";
import { LandingProcess } from "@/components/landing/landing-process";
import { LandingProductShowcase } from "@/components/landing/landing-product-showcase";
import { LandingAudience } from "@/components/landing/landing-audience";
import { LandingCTA } from "@/components/landing/landing-cta";
import { LandingFooter } from "@/components/landing/landing-footer";

export default function IntroductionPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#000000] film-grain">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[#000000]" />
        <div
          className="gradient-blob absolute -left-72 -top-72 h-[780px] w-[780px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(0, 255, 255, 0.055) 0%, transparent 68%)",
          }}
        />
        <div
          className="gradient-blob absolute -bottom-96 -right-80 h-[900px] w-[900px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(138, 43, 226, 0.07) 0%, transparent 68%)",
            animationDelay: "4s",
          }}
        />
      </div>

      <LandingNav />

      <main>
        <LandingHero />
        <LandingFeatureGrid />
        <LandingProcess />
        <LandingProductShowcase />
        <LandingAudience />
        <LandingCTA />
      </main>

      <LandingFooter />
    </div>
  );
}
