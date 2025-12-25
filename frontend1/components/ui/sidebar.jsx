"use client";
import { cn } from "@/lib/utils";
import React, { useState, createContext, useContext, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IconMenu2, IconX } from "@tabler/icons-react";
import Link from "next/link";

const SidebarContext = createContext(undefined);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true
}) => {
  const [openState, setOpenState] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setLoaded(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate, loaded }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = ({ className, children, ...props }) => {
  return (
    <>
      <DesktopSidebar className={className} {...props}>{children}</DesktopSidebar>
      <MobileSidebar className={className} {...props}>{children}</MobileSidebar>
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}) => {
  const { open, setOpen, animate, loaded } = useSidebar();
  
  // Add loading animation
  if (!loaded) {
    return (
      <div 
        className={cn(
          "h-full px-4 py-4 hidden md:flex md:flex-col bg-white dark:bg-neutral-900 w-[70px] shrink-0 border-r border-neutral-200 dark:border-neutral-800",
          className
        )}
      >
        <SidebarLoader />
      </div>
    );
  }

  return (
    <>
      <motion.div
        className={cn(
          "h-full px-4 py-4 hidden md:flex md:flex-col bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800 shadow-sm",
          className
        )}
        initial={{ width: animate ? "70px" : "250px" }}
        animate={{
          width: animate ? (open ? "250px" : "70px") : "250px",
        }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 30 
        }}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        {...props}
      >
        {children}
      </motion.div>
    </>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}) => {
  const { open, setOpen, loaded } = useSidebar();
  
  if (!loaded) {
    return (
      <div
        className={cn(
          "h-12 px-4 py-4 flex flex-row md:hidden items-center justify-between bg-white dark:bg-neutral-900 w-full border-b border-neutral-200 dark:border-neutral-800",
        )}
      >
        <div className="flex justify-end z-20 w-full">
          <IconMenu2
            className="text-neutral-600 dark:text-neutral-300 animate-pulse"
            onClick={() => setOpen(!open)} 
          />
        </div>
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          "h-12 px-4 py-4 flex flex-row md:hidden items-center justify-between bg-white dark:bg-neutral-900 w-full border-b border-neutral-200 dark:border-neutral-800",
        )}
        {...props}
      >
        <div className="flex justify-end z-20 w-full">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <IconMenu2
              className="text-neutral-600 dark:text-neutral-300"
              onClick={() => setOpen(!open)} 
            />
          </motion.div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ x: "-100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 30
              }}
              className={cn(
                "fixed h-full w-full inset-0 bg-gray-900 dark:bg-gray-900 p-10 z-[100] flex flex-col justify-between",
                className
              )}
            >
              <motion.div
                className="absolute right-10 top-10 z-50 text-gray-300 dark:text-gray-300"
                whileHover={{ scale: 1.1, rotate: 180 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setOpen(!open)}
              >
                <IconX />
              </motion.div>
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export const SidebarLink = ({
  link,
  className,
  isActive,
  onClick,
  ...props
}) => {
  const { open, animate } = useSidebar();
  
  return (
    <Link href={link.href} passHref>
      <motion.div
        onClick={onClick}
        whileHover={{ x: 5 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          "flex items-center justify-start gap-2 group/sidebar py-2 px-3 rounded-md transition-all cursor-pointer overflow-hidden",
          isActive
            ? "bg-gradient-to-r from-indigo-500 to-blue-500 text-white"
            : "text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800",
          className
        )}
        {...props}
      >
        <motion.div 
          whileHover={{ rotate: 10 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          {link.icon}
        </motion.div>
        
        <AnimatePresence mode="wait">
          {open && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              transition={{ duration: 0.2 }}
              className="text-sm whitespace-pre overflow-hidden"
            >
              {link.label}
              <motion.div 
                className="h-0.5 w-0 bg-gradient-to-r from-indigo-400 to-blue-400 group-hover/sidebar:w-full transition-all duration-300"
                initial={{ width: 0 }}
                whileHover={{ width: "100%" }}
              />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </Link>
  );
};

const SidebarLoader = () => {
  return (
    <div className="flex flex-col h-full items-center space-y-8 pt-4">
      <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800 animate-pulse"></div>
      <div className="flex flex-col space-y-6 w-full items-center">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="w-10 h-10 rounded-md bg-neutral-200 dark:bg-neutral-800 animate-pulse" style={{ 
            animationDelay: `${i * 0.1}s` 
          }}></div>
        ))}
      </div>
    </div>
  );
};
