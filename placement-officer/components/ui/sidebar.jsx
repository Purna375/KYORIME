"use client";
import { cn } from "@/lib/utils";
import React, { useState, createContext, useContext } from "react";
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

    const open = openProp !== undefined ? openProp : openState;
    const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

    return (
        <SidebarContext.Provider value={{ open, setOpen, animate }}>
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
    const { open, setOpen, animate } = useSidebar();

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
    const { open, setOpen } = useSidebar();

    return (
        <>
            <div
                className={cn(
                    "h-14 px-4 py-4 flex flex-row md:hidden items-center justify-between bg-neutral-900 border-b border-neutral-800 sticky top-0 z-50",
                    className
                )}
                {...props}
            >
                <div className="flex justify-end z-50 w-full">
                    <IconMenu2
                        className="text-gray-300 cursor-pointer"
                        onClick={() => setOpen(!open)}
                        size={24}
                    />
                </div>
                <AnimatePresence>
                    {open && (
                        <motion.div
                            initial={{ x: "-100%", opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: "-100%", opacity: 0 }}
                            transition={{
                                duration: 0.3,
                                ease: "easeInOut"
                            }}
                            className="fixed h-full w-full inset-0 bg-neutral-900 p-8 z-[100] flex flex-col justify-between"
                        >
                            <div
                                className="absolute right-8 top-8 z-50 text-gray-300 cursor-pointer"
                                onClick={() => setOpen(!open)}
                            >
                                <IconX size={24} />
                            </div>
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
    isActive,
    className,
    ...props
}) => {
    const { open, animate } = useSidebar();

    return (
        <Link
            href={link.href}
            className={cn(
                "flex items-center justify-start gap-3 group/sidebar py-3 px-3 rounded-xl transition-all duration-300",
                isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                    : "hover:bg-neutral-800 text-gray-400 hover:text-white",
                className
            )}
            {...props}
        >
            <div className={cn(
                "transition-transform duration-300",
                isActive && "scale-110"
            )}>
                {link.icon}
            </div>

            <motion.span
                animate={{
                    opacity: animate ? (open ? 1 : 0) : 1,
                    display: animate
                        ? open
                            ? "inline-block"
                            : "none"
                        : "inline-block",
                }}
                className={cn(
                    "text-sm font-bold uppercase tracking-wider whitespace-pre transition-all",
                    isActive ? "text-white" : ""
                )}
            >
                {link.label}
            </motion.span>
        </Link>
    );
};
