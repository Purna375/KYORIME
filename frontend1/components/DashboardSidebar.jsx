"use client";
import React, { useEffect, useState, useRef } from "react";
import { SiRoboflow } from "react-icons/si";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  IconLayoutDashboard,
  IconBrain,
  IconBook2,
  IconCode,
  IconListCheck,
  IconRobot,
  IconLoader2,
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/sidebar";
import { useSidebar } from "./ui/sidebar";
import { cn } from "@/lib/utils";

export function DashboardSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Remove artificial loading state
  // const [isLoading, setIsLoading] = useState(true);
  
  // Remove artificial loading timeout
  // useEffect(() => {
  //   // Simulate loading data
  //   const timer = setTimeout(() => {
  //     setIsLoading(false);
  //   }, 1000);
  //   return () => clearTimeout(timer);
  // }, []);
  
  const links = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: (
        <IconLayoutDashboard className="h-5 w-5 shrink-0 text-gray-300 dark:text-gray-300" />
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
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.1 }}
                >
                  <SidebarLink 
                    link={link} 
                    isActive={isActiveLink(link.href)} 
                  />
                </motion.div>
              ))}
            </div>
          </div>
          <div>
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
      <a href="/dashboard" className="flex items-center justify-center gap-3">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <SiRoboflow className="w-8 h-8 text-gray-200 dark:text-gray-300" />
        </motion.div>
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-xl font-extrabold tracking-wide"
          style={{
            backgroundImage: "linear-gradient(120deg, #aaa, #fff, #aaa)",
            backgroundSize: "200% 100%",
            backgroundPosition: `${shimmerPosition}% 0%`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            color: "transparent",
            textShadow: "0 1px 1px rgba(0,0,0,0.15)",
            transition: "background-position 0.3s ease-out",
          }}
        >
          KALKI
        </motion.span>
      </a>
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
    <div className="py-4 px-2 flex justify-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <SiRoboflow
          className="w-6 h-6 text-gray-400 dark:text-gray-100"
          style={{
            transition: "filter 0.3s ease-out",
            filter: `brightness(${90 + (shimmerPosition % 10)}%)`,
          }}
        />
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
        "flex items-center py-3 px-3 gap-3 rounded-md bg-gray-800 bg-opacity-50 backdrop-blur-sm",
        open ? "justify-start" : "justify-center"
      )}
      whileHover={{ 
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        transition: { duration: 0.2 }
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
    >
      <motion.button
        onClick={signOut}
        className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-semibold text-sm"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        title="Sign Out"
      >
        {user?.email?.charAt(0).toUpperCase() || "U"}
      </motion.button>
      
      {open && user && (
        <motion.div
          initial={{ opacity: 0, x: -5 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col overflow-hidden"
        >
          <motion.span 
            className="text-sm font-medium text-white truncate"
            animate={{ y: isHovered ? -20 : 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {truncateText(getDisplayName(), 10)}
          </motion.span>
          
          <motion.span 
            className="text-xs text-blue-400 truncate absolute"
            initial={{ y: 20 }}
            animate={{ y: isHovered ? 0 : 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {user.email && truncateText(user.email, 12)}
          </motion.span>
        </motion.div>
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
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          >
            <IconLoader2 className="w-8 h-8 text-blue-500" />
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
