"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
    IconLayoutDashboard,
    IconUsers,
    IconChartBar,
    IconFileAnalytics,
    IconSettings,
    IconLogout,
    IconBuildingBank,
    IconMegaphone,
    IconDeviceMobile
} from "@tabler/icons-react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar, SidebarBody, SidebarLink } from "./ui/sidebar";
import { cn } from "@/lib/utils";

export default function OfficerSidebar() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const [officerUser, setOfficerUser] = useState(null);

    const links = [
        {
            label: "Dashboard",
            href: "/dashboard",
            icon: <IconLayoutDashboard className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Students",
            href: "/students",
            icon: <IconUsers className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Analytics",
            href: "/analytics",
            icon: <IconChartBar className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Reports",
            href: "/reports",
            icon: <IconFileAnalytics className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Announcements",
            href: "/announcements",
            icon: <IconDeviceMobile className="h-5 w-5 shrink-0 text-gray-300" />,
        },
        {
            label: "Settings",
            href: "/settings",
            icon: <IconSettings className="h-5 w-5 shrink-0 text-gray-300" />,
        },
    ];

    const isActiveLink = (href) => {
        if (href === "/dashboard" && pathname === "/dashboard") return true;
        if (href !== "/dashboard" && pathname.startsWith(href)) return true;
        return false;
    };

    useEffect(() => {
        const user = localStorage.getItem('officerUser');
        if (user) setOfficerUser(JSON.parse(user));
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('officerToken');
        localStorage.removeItem('officerUser');
        window.location.href = '/login';
    };

    return (
        <div className={cn("h-screen flex-shrink-0 border-r border-gray-800 bg-gray-900 sticky top-0 left-0 z-50")}>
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
                        {/* Officer Profile Display */}
                        <AnimatePresence>
                            {open && officerUser && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex items-center gap-3 px-3 py-2 bg-neutral-800/50 rounded-xl"
                                >
                                    <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold uppercase shadow-lg shadow-blue-500/20">
                                        {officerUser.name?.substring(0, 2) || 'PO'}
                                    </div>
                                    <div className="flex flex-col min-w-0">
                                        <span className="text-xs font-black text-white truncate">{officerUser.name || 'Officer'}</span>
                                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tight truncate">{officerUser.college || 'College'}</span>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Logout Button */}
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
                                    Logout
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
        <Link href="/dashboard" className="font-normal flex space-x-2 items-center text-sm py-1 relative z-20">
            <div className="h-6 w-6 bg-blue-600 rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0 flex items-center justify-center">
                <IconBuildingBank className="h-4 w-4 text-white" />
            </div>
            <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-bold text-white whitespace-pre"
            >
                Placement Officer
            </motion.span>
        </Link>
    );
};

export const LogoIcon = () => {
    return (
        <Link href="/dashboard" className="font-normal flex space-x-2 items-center text-sm py-1 relative z-20">
            <div className="h-6 w-6 bg-blue-600 rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0 flex items-center justify-center">
                <IconBuildingBank className="h-4 w-4 text-white" />
            </div>
        </Link>
    );
};
