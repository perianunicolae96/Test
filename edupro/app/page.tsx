import type { Metadata } from "next";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import { Hero } from "@/components/landing/hero";
import { SocialProof } from "@/components/landing/social-proof";
import { Features } from "@/components/landing/features";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Pricing } from "@/components/landing/pricing";
import { FAQ } from "@/components/landing/faq";
import { CTASection } from "@/components/landing/cta-section";

export const metadata: Metadata = {
  title: "EduPro - Înveți mai rapid cu AI | Platforma #1 pentru elevi români",
  description:
    "EduPro este platforma AI pentru elevi și studenți din România. Generează rezumate, flashcards, quiz-uri și examene model BAC 2026 cu inteligență artificială, în limba română.",
  alternates: {
    canonical: "https://edupro.ro",
  },
  openGraph: {
    title: "EduPro - Înveți mai rapid cu AI în limba română",
    description:
      "Platforma AI #1 pentru elevi români. Rezumate, flashcards, quiz-uri și simulări BAC 2026 generate instant cu AI.",
    url: "https://edupro.ro",
    type: "website",
    locale: "ro_RO",
  },
};

export default function LandingPage() {
  return (
    <>
      <Navbar />
      <main className="flex flex-col flex-1">
        {/* 1. Hero — above the fold, animated CTA */}
        <Hero />

        {/* 2. Social proof — stats + testimonials + trust badges */}
        <SocialProof />

        {/* 3. Features — 6-card grid with glassmorphism */}
        <Features />

        {/* 4. How it works — 3 animated steps */}
        <HowItWorks />

        {/* 5. Pricing — 3 plans with billing toggle */}
        <Pricing />

        {/* 6. FAQ — accordion with JSON-LD */}
        <FAQ />

        {/* 7. Final CTA — gradient banner */}
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
