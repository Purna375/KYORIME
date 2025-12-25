"use client";
import {
  Navbar,
  NavBody,
  NavItems,
  MobileNav,
  NavbarButton,
  MobileNavHeader,
  MobileNavToggle,
  MobileNavMenu,
  NavbarLogo,
} from "@/components/ui/resizable-navbar";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

// Dynamically import heavy components with better loading
const Hero = dynamic(() => import("./Hero"), {
  loading: () => <HeroSkeleton />
});
const FeaturesSection = dynamic(() => import("./Features").then(mod => ({ default: mod.FeaturesSection })), {
  loading: () => <SectionSkeleton />
});
const Workflow = dynamic(() => import("./Workflow"), {
  loading: () => <SectionSkeleton />
});
const PricingSection = dynamic(() => import("./Pricing"), {
  loading: () => <SectionSkeleton />
});
const AboutSection = dynamic(() => import("./About"), {
  loading: () => <SectionSkeleton />
});
const FAQ = dynamic(() => import("./FAQ"), {
  loading: () => <SectionSkeleton />
});
const Testimonials = dynamic(() => import("./Testimonials"), {
  loading: () => <SectionSkeleton />
});
const ContactSection = dynamic(() => import("./Contact"), {
  loading: () => <SectionSkeleton />
});
const CTASection = dynamic(() => import("./CTA").then(mod => ({ default: mod.CTASection })), {
  loading: () => <CTASkeleton />
});
const Footer = dynamic(() => import("./Footer"), {
  loading: () => <FooterSkeleton />
});

// Skeleton loading components
const HeroSkeleton = () => (
  <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
    <div className="text-center space-y-8">
      <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mx-auto"></div>
      <div className="space-y-4">
        <div className="h-12 bg-white/10 rounded-lg animate-pulse max-w-2xl mx-auto"></div>
        <div className="h-6 bg-white/10 rounded animate-pulse max-w-lg mx-auto"></div>
        <div className="h-6 bg-white/10 rounded animate-pulse max-w-md mx-auto"></div>
      </div>
      <div className="flex gap-4 justify-center">
        <div className="h-12 w-32 bg-white/10 rounded-lg animate-pulse"></div>
        <div className="h-12 w-32 bg-blue-500/20 rounded-lg animate-pulse"></div>
      </div>
    </div>
  </div>
);

const SectionSkeleton = () => (
  <div className="py-20 bg-gradient-to-b from-gray-900 to-gray-800">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center space-y-4 mb-16">
        <div className="h-8 bg-gray-700 rounded animate-pulse max-w-md mx-auto"></div>
        <div className="h-4 bg-gray-700 rounded animate-pulse max-w-2xl mx-auto"></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-gray-800 rounded-xl p-6 space-y-4">
            <div className="w-12 h-12 bg-gray-700 rounded-lg animate-pulse"></div>
            <div className="h-6 bg-gray-700 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-700 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-700 rounded animate-pulse w-3/4"></div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const CTASkeleton = () => (
  <div className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
    <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
      <div className="space-y-8">
        <div className="h-12 bg-white/10 rounded animate-pulse max-w-2xl mx-auto"></div>
        <div className="h-6 bg-white/10 rounded animate-pulse max-w-xl mx-auto"></div>
        <div className="flex gap-4 justify-center">
          <div className="h-12 w-40 bg-white/20 rounded-lg animate-pulse"></div>
          <div className="h-12 w-40 bg-white/10 rounded-lg animate-pulse"></div>
        </div>
      </div>
    </div>
  </div>
);

const FooterSkeleton = () => (
  <div className="py-12 bg-gray-900 border-t border-gray-800">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-4">
            <div className="h-6 bg-gray-800 rounded animate-pulse w-24"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-800 rounded animate-pulse"></div>
              <div className="h-4 bg-gray-800 rounded animate-pulse w-3/4"></div>
              <div className="h-4 bg-gray-800 rounded animate-pulse w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Lazy load the Logo component
const Logo = dynamic(() => import("./DashboardSidebar").then(mod => ({ default: mod.Logo })), {
  ssr: false
});


export function NavbarDemo() {
  const router = useRouter();
  const navItems = [
    {
      name: "Features",
      link: "#features",
    },
    {
      name: "Pricing",
      link: "#pricing",
    },
    {
      name: "About",
      link: "#about",
    },
  ];

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [pageLoaded, setPageLoaded] = useState(false);

  // Simulate page loading completion
  useEffect(() => {
    const timer = setTimeout(() => {
      setPageLoaded(true);
    }, 100); // Small delay to ensure components start loading

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative w-full overflow-x-hidden">
      <Navbar>
        {/* Desktop Navigation */}
        <NavBody>
          <Logo />
          {pageLoaded ? (
            <NavItems items={navItems} />
          ) : (
            <div className="flex items-center gap-4">
              <div className="h-4 w-16 bg-gray-600 rounded animate-pulse"></div>
              <div className="h-4 w-16 bg-gray-600 rounded animate-pulse"></div>
              <div className="h-4 w-12 bg-gray-600 rounded animate-pulse"></div>
            </div>
          )}
          <div className="flex items-center gap-4">
            <NavbarButton variant="secondary" onClick={() => router.push("/sign-in")}>Login</NavbarButton>
            <NavbarButton variant="primary" href={"#contact"}>Contact Us</NavbarButton>
          </div>
        </NavBody>

        {/* Mobile Navigation */}
        <MobileNav>
          <MobileNavHeader>
            <NavbarLogo />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </MobileNavHeader>

          <MobileNavMenu
            isOpen={isMobileMenuOpen}
            onClose={() => setIsMobileMenuOpen(false)}
          >
            {pageLoaded ? (
              navItems.map((item, idx) => (
                <a
                  key={`mobile-link-${idx}`}
                  href={item.link}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="relative text-neutral-600 dark:text-neutral-300"
                >
                  <span className="block">{item.name}</span>
                </a>
              ))
            ) : (
              <div className="space-y-3 px-4">
                <div className="h-4 bg-gray-600 rounded animate-pulse"></div>
                <div className="h-4 bg-gray-600 rounded animate-pulse w-3/4"></div>
                <div className="h-4 bg-gray-600 rounded animate-pulse w-1/2"></div>
              </div>
            )}
            <div className="flex w-full flex-col gap-4">
              <NavbarButton
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full"
                href="/sign-in"
              >
                Login
              </NavbarButton>
              <NavbarButton
                onClick={() => setIsMobileMenuOpen(false)}
                variant="primary"
                className="w-full"
                href={"#contact"}
              >
                Contact Us
              </NavbarButton>
            </div>
          </MobileNavMenu>
        </MobileNav>
      </Navbar>
      <Hero />
      <AboutSection />
      <FeaturesSection />
      <Workflow />
      <PricingSection />
      <Testimonials />
      <FAQ />
      <CTASection />
      <ContactSection />
      <Footer />
    </div>
  );
}

