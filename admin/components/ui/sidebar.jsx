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
                        ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white" // CHANGED FOR ADMIN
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
                                className="h-0.5 w-0 bg-gradient-to-r from-violet-400 to-indigo-400 group-hover/sidebar:w-full transition-all duration-300"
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
