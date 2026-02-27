"use client";
import React, { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import NotificationBell from "@/components/NotificationBell";
import {
  IconLayoutDashboard,
  IconBrain,
  IconBook2,
  IconCode,
  IconListCheck,
  IconRobot,
  IconPresentation,
  IconTarget,
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/sidebar";
import { useSidebar } from "./ui/sidebar";
import { cn } from "@/lib/utils";

export function DashboardSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: (
        <IconLayoutDashboard className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-300" />
      ),
    },
    {
      label: "Job Readiness",
      href: "/dashboard/job-readiness",
      icon: (
        <IconTarget className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-300" />
      ),
    },
    {
      label: "AI Interview",
      href: "/dashboard/ai-interview",
      icon: (
        <IconBrain className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-300" />
      ),
    },
    {
      label: "Learning",
      href: "/dashboard/learning",
      icon: (
        <IconBook2 className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-300" />
      ),
    },
    {
      label: "Coding Practice",
      href: "/dashboard/coding-practice",
      icon: (
        <IconCode className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-300" />
      ),
    },
    {
      label: "Quizzes & Competitions",
      href: "/dashboard/quizes-comp",
      icon: (
        <IconListCheck className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-300" />
      ),
    },
    {
      label: "AI Tools",
      href: "/dashboard/ai-tools",
      icon: (
        <IconRobot className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-300" />
      ),
    },
  ];

  // Function to check if link is active based on current pathname
  const isActiveLink = (href) => {
    if (href === "/dashboard" && pathname === "/dashboard") {
      return true;
    }
    if (href !== "/dashboard" && pathname.startsWith(href)) {
      return true;
    }
    return false;
  };

  // Remove loading check
  // if (isLoading) {
  //   return <DashboardSidebarLoader />;
  // }

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className={cn(
        "h-screen flex-shrink-0 border-r border-gray-800 bg-gray-900 dark:border-gray-800 dark:bg-gray-900",
      )}
    >
      <Sidebar open={open} setOpen={setOpen}>
        <SidebarBody className="justify-between gap-10">
          <div className="flex flex-1 flex-col overflow-x-hidden overflow-y-auto">
            {open ? <Logo /> : <LogoIcon />}
            <div className="mt-8 flex flex-col gap-4">
              {links.map((link, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <SidebarLink
                    link={link}
                    isActive={isActiveLink(link.href)}
                  />
                </motion.div>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {open && <NotificationBell />}
            <UserProfileSection open={open} />
          </div>
        </SidebarBody>
      </Sidebar>
    </motion.div>
  );
}

// Reusing Logo and LogoIcon from the original code - not modifying these
export const Logo = () => {
  const [shimmerPosition, setShimmerPosition] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Only set up the interval if it doesn't exist yet
    if (intervalRef.current === null) {
      intervalRef.current = setInterval(() => {
        setShimmerPosition((prev) => (prev >= 100 ? 0 : prev + 2));
      }, 50);
    }

    // Clean up function to clear the interval when component unmounts
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []); // Empty dependency array means this only runs once on mount

  return (
    <div className="py-4 px-2">
      <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <img src="/logo.png" alt="Kyorime Logo" className="w-10 h-10 object-contain" />
        </motion.div>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xl font-bold tracking-tight"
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

export const LogoIcon = () => {
  const [shimmerPosition, setShimmerPosition] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => {
    // Only set up the interval if it doesn't exist yet
    if (intervalRef.current === null) {
      intervalRef.current = setInterval(() => {
        setShimmerPosition((prev) => (prev >= 100 ? 0 : prev + 2));
      }, 50);
    }

    // Clean up function to clear the interval when component unmounts
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []); // Empty dependency array means this only runs once on mount

  return (
    <div className="py-4 px-1 flex justify-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <img src="/logo.png" alt="Kyorime (きょりめ)" className="w-12 h-12 object-contain" />
      </motion.div>
    </div>
  );
};

// Modified User profile component with Supabase Auth
const UserProfileSection = ({ open }) => {
  const { user, signOut } = useAuth();
  const [isClient, setIsClient] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) return null;

  // Truncate long names/emails
  const truncateText = (text, maxLength = 10) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;

    const firstPart = text.substring(0, maxLength);
    return `${firstPart}...`;
  };

  // Get first name or username
  const getDisplayName = () => {
    if (!user) return "";

    if (user.user_metadata?.full_name) {
      const nameParts = user.user_metadata.full_name.split(" ");
      return nameParts[0];
    }

    if (user.email) {
      return user.email.split("@")[0];
    }

    return "Guest";
  };

  return (
    <motion.div
      className={cn(
        "flex items-center py-2 px-2 gap-3 rounded-xl bg-neutral-800/50 backdrop-blur-md border border-neutral-700/50 group",
        open ? "justify-start" : "justify-center"
      )}
      whileHover={{
        backgroundColor: "rgba(255, 255, 255, 0.05)",
        borderColor: "rgba(6, 182, 212, 0.3)",
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <Link href="/dashboard/profile" className="flex items-center gap-3 flex-1 overflow-hidden">
        <motion.div
          className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-cyan-500/20"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          {user?.user_metadata?.full_name?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || "U"}
        </motion.div>

        {open && user && (
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-bold text-white truncate group-hover:text-cyan-400 transition-colors">
              {getDisplayName()}
            </span>
            <span className="text-[10px] text-neutral-500 truncate group-hover:text-neutral-400">
              View Profile
            </span>
          </div>
        )}
      </Link>

      {open && (
        <button
          onClick={signOut}
          className="p-2 text-neutral-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
          title="Sign Out"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>
      )}
    </motion.div>
  );
};

// Loading state for the sidebar
const DashboardSidebarLoader = () => {
  return (
    <div className="h-screen flex-shrink-0 border-r border-gray-800 bg-gray-900 dark:border-gray-800 dark:bg-gray-900 p-4">
      <div className="flex flex-col h-full">
        <div className="flex justify-center items-center py-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0.5 }}
            animate={{ scale: [0.8, 1.1, 0.8], opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
          >
            <img src="/logo.png" alt="Loading..." className="w-10 h-10 object-contain" />
          </motion.div>
        </div>

        <div className="mt-8 space-y-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-10 bg-gray-800 rounded-md animate-pulse"
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>

        <div className="mt-auto">
          <div className="h-14 bg-gray-800 rounded-md animate-pulse" />
        </div>
      </div>
    </div>
  );
};
