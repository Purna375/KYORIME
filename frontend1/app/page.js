import { NavbarDemo } from "@/components/Navbar";
import Hero from "@/components/Hero";
import { ThreeDMarqueeDemoSecond } from "@/components/ThreeDMarqueeDemoSecond";
import dynamic from 'next/dynamic';

// Dynamically import below-the-fold components to reduce initial JS bundle size
const FeaturesSection = dynamic(() => import("@/components/Features").then(mod => mod.FeaturesSection));
const Workflow = dynamic(() => import("@/components/Workflow"));
const PricingSection = dynamic(() => import("@/components/Pricing"));
const AboutSection = dynamic(() => import("@/components/About"));
const FAQ = dynamic(() => import("@/components/FAQ"));
const Testimonials = dynamic(() => import("@/components/Testimonials"));
const ContactSection = dynamic(() => import("@/components/Contact"));
const CTASection = dynamic(() => import("@/components/CTA").then(mod => mod.CTASection));
const Footer = dynamic(() => import("@/components/Footer"));

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 relative w-full overflow-x-hidden">
      {/* Navbar and Hero loaded eagerly for LCP */}
      <NavbarDemo />
      <Hero />

      <div className="mt-10 sm:mt-12 md:mt-16 w-full overflow-hidden">
        <ThreeDMarqueeDemoSecond />
      </div>

      {/* Lazy loaded sections */}
      <AboutSection />
      <FeaturesSection />
      <Workflow />
      <PricingSection />
      <Testimonials />
      <FAQ />
      <CTASection />
      <ContactSection />
      <Footer />
    </main>
  );
}

