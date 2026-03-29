"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
    IconUser,
    IconMail,
    IconPhone,
    IconSchool,
    IconCalendar,
    IconMapPin,
    IconAward,
    IconEdit,
    IconDeviceFloppy,
    IconCheck,
    IconX,
    IconChevronRight,
    IconCamera,
    IconTrash,
    IconAlertTriangle
} from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from 'react-toastify';
import ConfirmationModal from "@/components/ui/ConfirmationModal";

export default function ProfilePage() {
    const { user, signOut } = useAuth();
    const router = useRouter();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saveLoading, setSaveLoading] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const [formData, setFormData] = useState({
        full_name: "",
        email: "",
        phone: "",
        date_of_birth: "",
        gender: "",
        address: "",
        city: "",
        state: "",
        college_name: "",
        roll_number: "",
        graduation_year: "",
        degree: "",
        branch: "",
        cgpa: ""
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/profile`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
                }
            });
            if (response.ok) {
                const data = await response.json();
                const p = data.data.profile;
                setProfile(p);
                setFormData({
                    full_name: p.full_name || "",
                    email: p.email || "",
                    phone: p.phone || "",
                    date_of_birth: p.date_of_birth || "",
                    gender: p.gender || "",
                    address: p.address || "",
                    city: p.city || "",
                    state: p.state || "",
                    college_name: p.college_name || "",
                    roll_number: p.roll_number || "",
                    graduation_year: p.graduation_year || "",
                    degree: p.degree || "",
                    branch: p.branch || "",
                    cgpa: p.cgpa || ""
                });
            }
        } catch (error) {
            console.error("Error fetching profile:", error);
            toast.error("Failed to fetch profile data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        setSaveLoading(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/profile`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                setProfile(data.data.profile);
                setEditing(false);
                toast.success("Profile updated successfully!");
            } else {
                // Display the error message from the backend
                const errorMessage = data.message || "Failed to update profile.";
                toast.error(errorMessage);
            }
        } catch (error) {
            console.error("Error saving profile:", error);
            toast.error("An error occurred while saving. Please try again.");
        } finally {
            setSaveLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        setShowDeleteDialog(false);
        const toastId = toast.loading("Deleting your account...");

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/profile/delete-account`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('backend_token')}`
                }
            });

            if (response.ok) {
                // Sign out from Supabase client-side
                await signOut();

                // Clear local storage
                localStorage.removeItem('backend_token');
                localStorage.removeItem('user');
                localStorage.removeItem('projectIdeas');

                toast.update(toastId, {
                    render: "Account deleted successfully",
                    type: "success",
                    isLoading: false,
                    autoClose: 3000
                });

                // Redirect to home
                router.push('/');
            } else {
                const data = await response.json();
                toast.update(toastId, {
                    render: data.error || "Failed to delete account",
                    type: "error",
                    isLoading: false,
                    autoClose: 3000
                });
            }
        } catch (error) {
            console.error("Error deleting account:", error);
            toast.update(toastId, {
                render: "An error occurred while deleting your account.",
                type: "error",
                isLoading: false,
                autoClose: 3000
            });
        }
    };

    if (loading) {
        return (
            <div className="flex h-[80vh] items-center justify-center">
                <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-neutral-900 text-white pb-20">
            {/* Header with Title */}
            <div className="bg-gradient-to-r from-neutral-800/90 to-neutral-900/90 backdrop-blur-sm text-white p-10 shadow-2xl rounded-b-3xl lg:rounded-b-[50px] border-b border-cyan-500/30">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <div className="relative group">
                                <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center text-3xl font-black text-white shadow-lg shadow-cyan-500/20">
                                    {profile?.full_name?.charAt(0).toUpperCase() || "U"}
                                </div>
                                {editing && (
                                    <button className="absolute -bottom-2 -right-2 p-2 bg-neutral-800 rounded-xl border border-neutral-700 text-cyan-400 hover:text-white transition-colors">
                                        <IconCamera size={16} />
                                    </button>
                                )}
                            </div>
                            <div>
                                <h1 className="text-3xl font-black tracking-tight">{profile?.full_name}</h1>
                                <p className="text-gray-400 text-sm mt-1 flex items-center gap-2">
                                    <IconMail size={14} className="text-cyan-500" />
                                    {profile?.email}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => setEditing(!editing)}
                            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all shadow-lg ${editing
                                ? "bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20"
                                : "bg-cyan-600 text-white hover:bg-cyan-500 shadow-cyan-500/20"
                                }`}
                        >
                            {editing ? <><IconX size={20} /> Cancel</> : <><IconEdit size={20} /> Edit Profile</>}
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">


                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content Areas */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Personal Information Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-neutral-800/40 backdrop-blur-sm rounded-2xl p-8 border border-neutral-700/50 shadow-xl"
                        >
                            <div className="flex items-center gap-3 mb-8 border-b border-neutral-700/50 pb-4">
                                <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400 border border-cyan-500/20">
                                    <IconUser size={20} />
                                </div>
                                <h3 className="text-xl font-bold text-white">Personal Information</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                                <ProfileInput
                                    label="Full Name"
                                    value={formData.full_name}
                                    isEditing={editing}
                                    onChange={(val) => setFormData({ ...formData, full_name: val })}
                                />
                                <ProfileInput
                                    label="Phone Number"
                                    value={formData.phone}
                                    isEditing={editing}
                                    placeholder="+91 XXXXX XXXXX"
                                    onChange={(val) => setFormData({ ...formData, phone: val })}
                                />
                                <ProfileInput
                                    label="Date of Birth"
                                    value={formData.date_of_birth}
                                    isEditing={editing}
                                    type="date"
                                    onChange={(val) => setFormData({ ...formData, date_of_birth: val })}
                                />
                                <ProfileInput
                                    label="Gender"
                                    value={formData.gender}
                                    isEditing={editing}
                                    type="select"
                                    options={[
                                        { label: "Male", value: "male" },
                                        { label: "Female", value: "female" },
                                        { label: "Other", value: "other" },
                                        { label: "Prefer not to say", value: "prefer_not_to_say" }
                                    ]}
                                    onChange={(val) => setFormData({ ...formData, gender: val })}
                                />
                            </div>

                            <div className="mt-8 space-y-6">
                                <ProfileInput
                                    label="Full Address"
                                    value={formData.address}
                                    isEditing={editing}
                                    textarea
                                    onChange={(val) => setFormData({ ...formData, address: val })}
                                />
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <ProfileInput
                                        label="City"
                                        value={formData.city}
                                        isEditing={editing}
                                        onChange={(val) => setFormData({ ...formData, city: val })}
                                    />
                                    <ProfileInput
                                        label="State"
                                        value={formData.state}
                                        isEditing={editing}
                                        onChange={(val) => setFormData({ ...formData, state: val })}
                                    />
                                </div>
                            </div>
                        </motion.div>

                        {/* Academic Information Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="bg-neutral-800/40 backdrop-blur-sm rounded-2xl p-8 border border-neutral-700/50 shadow-xl"
                        >
                            <div className="flex items-center gap-3 mb-8 border-b border-neutral-700/50 pb-4">
                                <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400 border border-purple-500/20">
                                    <IconSchool size={20} />
                                </div>
                                <h3 className="text-xl font-bold text-white">Academic Details</h3>
                            </div>

                            <div className="space-y-6">
                                <ProfileInput
                                    label="University / College"
                                    value={formData.college_name}
                                    isEditing={false} // Permanently locked after setup usually
                                />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <ProfileInput
                                        label="Degree"
                                        value={formData.degree}
                                        isEditing={editing}
                                        placeholder="e.g. B.Tech, MCA"
                                        onChange={(val) => setFormData({ ...formData, degree: val })}
                                    />
                                    <ProfileInput
                                        label="Specialization / Branch"
                                        value={formData.branch}
                                        isEditing={editing}
                                        placeholder="e.g. Computer Science"
                                        onChange={(val) => setFormData({ ...formData, branch: val })}
                                    />
                                    <ProfileInput
                                        label="Graduation Year"
                                        value={formData.graduation_year}
                                        isEditing={editing}
                                        onChange={(val) => setFormData({ ...formData, graduation_year: val })}
                                    />
                                    <ProfileInput
                                        label="Current CGPA"
                                        value={formData.cgpa}
                                        isEditing={editing}
                                        placeholder="0.00"
                                        onChange={(val) => setFormData({ ...formData, cgpa: val })}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* Sidebar Area (Quick Actions / Stats) */}
                    <div className="space-y-8">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="bg-neutral-800/60 backdrop-blur-md rounded-2xl p-6 border border-cyan-500/20"
                        >
                            <h4 className="text-sm font-black uppercase tracking-widest text-cyan-400 mb-4 tracking-tighter">Verification & Trust</h4>
                            <div className="space-y-4">
                                <StatusItem
                                    label="Email Identity"
                                    active={true}
                                    customSuffix="Verified"
                                />
                                <StatusItem
                                    label="Academic Records"
                                    active={profile?.college_locked}
                                    customSuffix="Locked"
                                />
                                <StatusItem
                                    label="Skill Level"
                                    active={false}
                                    customSuffix="AI-Assessed"
                                    customPending="Not Assessed"
                                />
                            </div>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="bg-red-950/20 backdrop-blur-md rounded-2xl p-6 border border-red-500/20"
                        >
                            <h4 className="text-sm font-black uppercase tracking-widest text-red-500 mb-4 tracking-tighter flex items-center gap-2">
                                <IconAlertTriangle size={16} /> Danger Zone
                            </h4>
                            <p className="text-xs text-red-200/60 mb-4 leading-relaxed">
                                Once you delete your account, there is no going back. Please be certain.
                            </p>
                            <button
                                onClick={() => setShowDeleteDialog(true)}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl font-bold border border-red-500/30 transition-all text-sm"
                            >
                                <IconTrash size={18} /> Delete Account
                            </button>
                        </motion.div>

                        {/* Delete Confirmation Dialog */}
                        <ConfirmationModal
                            isOpen={showDeleteDialog}
                            title="Delete Account?"
                            message={
                                <div className="text-neutral-400 text-left text-sm leading-relaxed">
                                    This action cannot be undone. You will permanently lose all your:
                                    <ul className="mt-4 bg-neutral-800/50 p-4 rounded-xl space-y-2 border border-neutral-700/50">
                                        <li className="flex items-center gap-2 text-red-300">
                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Course Progress
                                        </li>
                                        <li className="flex items-center gap-2 text-red-300">
                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Job Readiness Scores
                                        </li>
                                        <li className="flex items-center gap-2 text-red-300">
                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Saved Projects & Resumes
                                        </li>
                                        <li className="flex items-center gap-2 text-red-300">
                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> User Profile Data
                                        </li>
                                    </ul>
                                </div>
                            }
                            confirmText="Delete"
                            cancelText="Cancel"
                            onConfirm={handleDeleteAccount}
                            onCancel={() => setShowDeleteDialog(false)}
                            isDangerous={true}
                        />

                        {editing && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-gradient-to-br from-cyan-600 to-blue-700 rounded-2xl p-6 shadow-2xl shadow-cyan-500/20"
                            >
                                <h4 className="text-lg font-bold text-white mb-2">Unsaved Changes</h4>
                                <p className="text-white/70 text-sm mb-6">You have modified your profile details. Don't forget to save before leaving.</p>
                                <button
                                    onClick={handleSave}
                                    disabled={saveLoading}
                                    className="w-full bg-white text-black py-3 rounded-xl font-black flex items-center justify-center gap-2 hover:bg-neutral-100 transition-all disabled:opacity-50"
                                >
                                    {saveLoading ? (
                                        <div className="w-5 h-5 border-2 border-neutral-300 border-t-black rounded-full animate-spin"></div>
                                    ) : (
                                        <><IconDeviceFloppy size={20} /> Save All Changes</>
                                    )}
                                </button>
                            </motion.div>
                        )}
                    </div>
                </div>
            </div >
        </div >
    );
}

function ProfileInput({ label, value, isEditing, onChange, type = "text", placeholder, textarea, options }) {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-neutral-500 ml-1">
                {label}
            </label>

            {isEditing ? (
                <div className={`relative transition-all duration-300 ${isFocused ? 'scale-[1.01]' : ''}`}>
                    {textarea ? (
                        <textarea
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            rows={3}
                            className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 transition-all placeholder-neutral-700 resize-none shadow-inner"
                            placeholder={placeholder}
                        />
                    ) : type === "select" ? (
                        <select
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 transition-all appearance-none cursor-pointer"
                        >
                            <option value="" disabled className="bg-neutral-800">Select {label}</option>
                            {options.map(opt => (
                                <option key={opt.value} value={opt.value} className="bg-neutral-800">
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    ) : (
                        <input
                            type={type}
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            className="w-full bg-neutral-900/50 border border-neutral-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-cyan-500/50 transition-all placeholder-neutral-700 shadow-inner"
                            placeholder={placeholder}
                        />
                    )}
                    {type === "select" && <IconChevronRight size={16} className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-neutral-500 pointer-events-none" />}
                </div>
            ) : (
                <div className="bg-neutral-900/30 border border-transparent rounded-xl px-4 py-3 text-gray-300 font-medium min-h-[48px] flex items-center">
                    {value || <span className="text-neutral-700 italic">Not provided</span>}
                </div>
            )}
        </div>
    );
}

function StatusItem({ label, active, customSuffix = "Verified", customPending = "Pending" }) {
    return (
        <div className="flex items-center justify-between group">
            <span className="text-sm font-medium text-gray-300">{label}</span>
            {active ? (
                <span className="flex items-center gap-1.5 text-[10px] font-black uppercase bg-green-500/10 text-green-500 px-2.5 py-1 rounded-full border border-green-500/20 whitespace-nowrap">
                    <IconCheck size={10} /> {customSuffix}
                </span>
            ) : (
                <span className="text-[10px] font-black uppercase bg-neutral-800 text-neutral-500 px-2.5 py-1 rounded-full border border-neutral-700 whitespace-nowrap">
                    {customPending}
                </span>
            )}
        </div>
    );
}
