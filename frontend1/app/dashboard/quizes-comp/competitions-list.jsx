"use client";

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconTrophy, IconLoader2, IconSearch, IconRefresh, IconFilter } from '@tabler/icons-react';
import { competitionAPI } from '@/lib/competitionAPI';
import CompetitionCard from '@/components/CompetitionCard';
import { toast } from 'react-toastify';

const CompetitionsListPage = () => {
    const [competitions, setCompetitions] = useState([]);
    const [filteredCompetitions, setFilteredCompetitions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all'); // all, registration_open, active, completed, my_registrations
    const [searchQuery, setSearchQuery] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');

    useEffect(() => {
        fetchCompetitions();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [competitions, activeTab, searchQuery, typeFilter]);

    const fetchCompetitions = async () => {
        setLoading(true);
        try {
            const result = await competitionAPI.getCompetitions();
            if (result.success) {
                setCompetitions(result.data);
            } else {
                toast.error('Failed to fetch competitions');
            }
        } catch (error) {
            console.error('Error fetching competitions:', error);
            toast.error('Failed to load competitions');
        } finally {
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let filtered = [...competitions];

        // Tab filter
        if (activeTab === 'my_registrations') {
            filtered = filtered.filter(c => c.isRegistered);
        } else if (activeTab !== 'all') {
            filtered = filtered.filter(c => c.status === activeTab);
        }

        // Type filter
        if (typeFilter !== 'all') {
            filtered = filtered.filter(c => c.type === typeFilter);
        }

        // Search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(c => 
                c.title.toLowerCase().includes(query) ||
                c.description?.toLowerCase().includes(query)
            );
        }

        setFilteredCompetitions(filtered);
    };

    const handleRegistrationChange = (competitionId, isRegistered) => {
        setCompetitions(prev => 
            prev.map(c => c.id === competitionId ? { ...c, isRegistered } : c)
        );
    };

    const tabs = [
        { id: 'all', label: 'All Competitions', count: competitions.length },
        { id: 'registration_open', label: 'Registration Open', count: competitions.filter(c => c.status === 'registration_open').length },
        { id: 'active', label: 'Live Now', count: competitions.filter(c => c.status === 'active').length },
        { id: 'completed', label: 'Completed', count: competitions.filter(c => c.status === 'completed' || c.status === 'results_published').length },
        { id: 'my_registrations', label: 'My Registrations', count: competitions.filter(c => c.isRegistered).length }
    ];

    const typeFilters = [
        { id: 'all', label: 'All Types' },
        { id: 'Coding', label: 'Coding' },
        { id: 'Aptitude', label: 'Aptitude' },
        { id: 'Mixed', label: 'Mixed' },
        { id: 'Verbal', label: 'Verbal' }
    ];

    return (
        <div className="min-h-screen bg-slate-950 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h1 className="text-4xl font-bold text-white flex items-center gap-3">
                                <IconTrophy size={40} className="text-cyan-400" />
                                Competitions
                            </h1>
                            <p className="text-gray-400 mt-2">
                                Participate in exciting competitions and showcase your skills
                            </p>
                        </div>
                        <button
                            onClick={fetchCompetitions}
                            className="p-3 bg-neutral-800 hover:bg-neutral-700 rounded-lg transition-colors"
                        >
                            <IconRefresh size={20} className="text-gray-300" />
                        </button>
                    </div>

                    {/* Search and Filters */}
                    <div className="flex flex-col sm:flex-row gap-4 mt-6">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <IconSearch size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search competitions..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-neutral-900 border border-neutral-800 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 transition-colors"
                            />
                        </div>

                        {/* Type Filter */}
                        <div className="relative">
                            <select
                                value={typeFilter}
                                onChange={(e) => setTypeFilter(e.target.value)}
                                className="px-4 py-3 bg-neutral-900 border border-neutral-800 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors appearance-none pr-10 cursor-pointer"
                            >
                                {typeFilters.map(filter => (
                                    <option key={filter.id} value={filter.id}>
                                        {filter.label}
                                    </option>
                                ))}
                            </select>
                            <IconFilter size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="mb-8 border-b border-neutral-800 overflow-x-auto">
                    <div className="flex gap-6">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`pb-4 px-2 font-medium transition-colors whitespace-nowrap border-b-2 ${
                                    activeTab === tab.id
                                        ? 'text-cyan-400 border-cyan-400'
                                        : 'text-gray-400 border-transparent hover:text-gray-300'
                                }`}
                            >
                                {tab.label}
                                {tab.count > 0 && (
                                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                                        activeTab === tab.id
                                            ? 'bg-cyan-500/20 text-cyan-400'
                                            : 'bg-neutral-800 text-gray-400'
                                    }`}>
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Competitions Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <IconLoader2 size={40} className="animate-spin text-cyan-400" />
                    </div>
                ) : filteredCompetitions.length === 0 ? (
                    <div className="text-center py-20">
                        <IconTrophy size={60} className="mx-auto mb-4 text-gray-600" />
                        <h3 className="text-xl font-semibold text-gray-400 mb-2">
                            No competitions found
                        </h3>
                        <p className="text-gray-500">
                            {searchQuery ? 'Try adjusting your search or filters' : 'Check back later for new competitions'}
                        </p>
                    </div>
                ) : (
                    <motion.div
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ staggerChildren: 0.1 }}
                    >
                        {filteredCompetitions.map((competition) => (
                            <CompetitionCard
                                key={competition.id}
                                competition={competition}
                                onRegistrationChange={handleRegistrationChange}
                            />
                        ))}
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default CompetitionsListPage;
