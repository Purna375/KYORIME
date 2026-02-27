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
import Link from "next/link";
import { motion } from "framer-motion";

// Lazy load the Logo component for hydration perf
// Local responsive Logo component
const Logo = () => {
  const [shimmerPosition, setShimmerPosition] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setShimmerPosition((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 50);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="py-4 px-2">
      <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <img src="/logo.png" alt="Kyorime Logo" className="w-8 h-8 md:w-9 md:h-9 object-contain" />
        </motion.div>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-lg md:text-xl font-bold tracking-tight"
          style={{
            backgroundImage: "linear-gradient(120deg, #aaa, #fff, #aaa)",
            backgroundSize: "200% 100%",
            backgroundPosition: `${shimmerPosition}% 0%`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
            textShadow: "0 1px 1px rgba(0,0,0,0.15)",
            transition: "background-position 0.3s ease-out",
            letterSpacing: "-0.02em"
          }}
        >
          Kyorime
        </motion.span>
      </Link>
    </div>
  );
};

export function NavbarDemo() {
  const router = useRouter(); // Kept if needed for other logic, but Login uses href now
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
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  return (
    <div className="relative w-full overflow-x-hidden">
      <Navbar>
        {/* Desktop Navigation */}
        <NavBody className="gap-4 md:gap-8">
          <Logo />
          {hasMounted ? (
            <NavItems items={navItems} />
          ) : (
            <div className="flex-1"></div>
          )}
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <NavbarButton variant="secondary" href="/sign-in">Login</NavbarButton>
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
            {navItems.map((item, idx) => (
              <a
                key={`mobile-link-${idx}`}
                href={item.link}
                onClick={() => setIsMobileMenuOpen(false)}
                className="relative text-neutral-600 dark:text-neutral-300"
              >
                <span className="block">{item.name}</span>
              </a>
            ))}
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
    </div>
  );
}


