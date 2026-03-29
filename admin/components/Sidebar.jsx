"use client";
import React, { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
    IconLayoutDashboard,
    IconTrophy,
    IconUsers,
    IconChartBar,
    IconBrain,
    IconSettings,
    IconLogout,
    IconUser
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/sidebar";
import { cn } from "@/lib/utils";

export default function AdminSidebar() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    const links = [
        {
            label: "Dashboard",
            href: "/",
            icon: <IconLayoutDashboard className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Competitions",
            href: "/competitions",
            icon: <IconTrophy className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Users",
            href: "/users",
            icon: <IconUsers className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Placement Officers",
            href: "/placement-officers",
            icon: <IconUser className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Admin Settings",
            href: "/settings",
            icon: <IconSettings className="h-5 w-5 shrink-0 text-gray-300" />,
        },
    ];

    const isActiveLink = (href) => {
        if (href === "/" && pathname === "/") return true;
        if (href !== "/" && pathname.startsWith(href)) return true;
        return false;
    };

    const [adminUser, setAdminUser] = useState(null);

    const displayName = adminUser?.full_name || adminUser?.name || 'Admin';
    const displayRole = adminUser?.role || 'Admin';
    const initials = displayName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'AD';

    useEffect(() => {
        const user = localStorage.getItem('adminUser');
        if (user) setAdminUser(JSON.parse(user));
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        window.location.href = '/login'; // Force reload to clear states
    };

    return (
        <div className={cn("h-screen shrink-0 border-r border-gray-800 bg-gray-900 sticky top-0 left-0 z-50")}>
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

                    <div className="flex flex-col gap-6 pt-4 border-t border-neutral-800">
                        {/* Admin Profile Display */}
                        <AnimatePresence>
                            {open && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center gap-3 px-3 py-2 bg-neutral-800/50 rounded-xl"
                                >
                                    <div className="w-8 h-8 rounded-full bg-violet-600 flex items-center justify-center text-white text-xs font-bold uppercase shadow-lg shadow-violet-500/20">
                                        {initials}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-xs font-black text-white truncate">{displayName}</span>
                                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">{displayRole}</span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Enhanced Logout Button */}
                        <button
                            onClick={handleLogout}
                            className={cn(
                                "flex items-center gap-2 group cursor-pointer transition-all duration-300",
                                open ? "px-4 py-2 hover:bg-red-500/10 rounded-xl" : "justify-center py-2"
                            )}
                        >
                            <div className={cn(
                                "p-1.5 rounded-lg bg-neutral-800 group-hover:bg-red-500/20 group-hover:scale-110 transition-all duration-300",
                                !open && "scale-125"
                            )}>
                                <IconLogout size={18} className="text-red-400" />
                            </div>
                            {open && (
                                <span className="text-red-400 text-sm font-black uppercase tracking-widest group-hover:translate-x-1 transition-transform">
                                    Exit System
                                </span>
                            )}
                        </button>
                    </div>
                </SidebarBody>
            </Sidebar>
        </div>
    );
}

export const Logo = () => {
    return (
        <Link href="/" className="font-normal flex space-x-2 items-center text-sm py-1 relative z-20">
            <div className="h-6 w-6 bg-violet-600 rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm shrink-0 flex items-center justify-center">
                <IconBrain className="h-4 w-4 text-white" />
            </div>
            <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-bold text-white whitespace-pre"
            >
                Kyorime<span className="text-violet-500">.Admin</span>
            </motion.span>
        </Link>
    );
};

export const LogoIcon = () => {
    return (
        <Link href="/" className="font-normal flex space-x-2 items-center text-sm py-1 relative z-20">
            <div className="h-6 w-6 bg-violet-600 rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm shrink-0 flex items-center justify-center">
                <IconBrain className="h-4 w-4 text-white" />
            </div>
        </Link>
    );
};
