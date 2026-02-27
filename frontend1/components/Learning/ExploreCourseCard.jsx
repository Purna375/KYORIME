import React from 'react';
import { motion } from 'framer-motion';
import {
    IconBook,
    IconClock,
    IconUsers,
    IconTrophy,
    IconChevronRight,
    IconTrash
} from '@tabler/icons-react';

export default function ExploreCourseCard({ course, onClick, onEnroll, onDelete }) {
    const getDifficultyColor = (difficulty) => {
        const colors = {
            beginner: 'bg-green-500/10 text-green-400 border-green-500/20',
            intermediate: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
            advanced: 'bg-red-500/10 text-red-400 border-red-500/20',
            expert: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
        };
        return colors[difficulty?.toLowerCase()] || colors.beginner;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return `${Math.floor(diffDays / 30)} months ago`;
    };

    return (
        <motion.div
            onClick={onClick}
            className="relative bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden cursor-pointer group"
            style={{ width: '340px', height: '450px' }}
            whileHover={{ scale: 1.02, y: -4 }}
            transition={{ duration: 0.2 }}
        >
            {/* Hover Glow Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-blue-500/0 to-purple-500/0 group-hover:from-cyan-500/5 group-hover:via-blue-500/5 group-hover:to-purple-500/5 transition-all duration-300" />

            {/* Enhanced Border on Hover */}
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-cyan-500/30 rounded-2xl transition-all duration-300" />

            {/* Content */}
            <div className="relative h-full flex flex-col p-6">
                {/* Header */}
                <div className="flex-shrink-0 mb-4">
                    <div className="flex items-start justify-between gap-2 mb-3">
                        <h3 className="text-lg font-bold text-white line-clamp-2 group-hover:text-cyan-50 transition-colors">
                            {course.title}
                        </h3>
                        <IconChevronRight
                            size={20}
                            className="text-gray-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1"
                        />
                    </div>

                    <p className="text-sm text-gray-400 line-clamp-2 mb-3">
                        {course.description}
                    </p>

                    {/* Difficulty Badge */}
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${getDifficultyColor(course.difficulty)}`}>
                        {course.difficulty}
                    </span>
                </div>

                {/* Statistics Grid */}
                <div className="flex-1 grid grid-cols-2 gap-3 mb-4">
                    {/* Enrollments */}
                    <div className="bg-neutral-950/50 border border-neutral-800 rounded-xl p-3 group-hover:border-neutral-700 transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <IconUsers size={16} className="text-cyan-400" />
                            <span className="text-xs text-gray-500 font-medium">Enrolled</span>
                        </div>
                        <p className="text-lg font-bold text-white">{course.enrollmentCount || 0}</p>
                    </div>

                    {/* Chapters */}
                    <div className="bg-neutral-950/50 border border-neutral-800 rounded-xl p-3 group-hover:border-neutral-700 transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <IconBook size={16} className="text-purple-400" />
                            <span className="text-xs text-gray-500 font-medium">Chapters</span>
                        </div>
                        <p className="text-lg font-bold text-white">{course.chapters?.length || 0}</p>
                    </div>

                    {/* Duration */}
                    <div className="bg-neutral-950/50 border border-neutral-800 rounded-xl p-3 group-hover:border-neutral-700 transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <IconClock size={16} className="text-orange-400" />
                            <span className="text-xs text-gray-500 font-medium">Duration</span>
                        </div>
                        <p className="text-sm font-bold text-white">{course.duration}</p>
                    </div>

                    {/* Created */}
                    <div className="bg-neutral-950/50 border border-neutral-800 rounded-xl p-3 group-hover:border-neutral-700 transition-colors">
                        <div className="flex items-center gap-2 mb-1">
                            <IconTrophy size={16} className="text-green-400" />
                            <span className="text-xs text-gray-500 font-medium">Created</span>
                        </div>
                        <p className="text-xs font-bold text-white">{formatDate(course.createdAt)}</p>
                    </div>
                </div>

                {/* Creator Section & Enroll Action */}
                <div className="flex-shrink-0 pt-4 border-t border-neutral-800 group-hover:border-neutral-700 transition-colors flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                        {/* Avatar */}
                        <div className="flex-shrink-0">
                            {course.creator?.avatar ? (
                                <img
                                    src={course.creator.avatar}
                                    alt={course.creator.name}
                                    className="w-10 h-10 rounded-full border-2 border-neutral-700 group-hover:border-cyan-500/50 transition-colors"
                                />
                            ) : (
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white font-bold text-sm border-2 border-neutral-700 group-hover:border-cyan-500/50 transition-colors">
                                    {course.creator?.name?.charAt(0)?.toUpperCase() || 'A'}
                                </div>
                            )}
                        </div>

                        {/* Creator Info */}
                        <div className="flex-1 min-w-0">
                            <p className="text-xs text-gray-500 font-medium">Created by</p>
                            <p className="text-sm font-semibold text-white truncate group-hover:text-cyan-50 transition-colors">
                                {course.creator?.name || 'Anonymous'}
                            </p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                        {course.isEnrolled ? (
                            <motion.button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onClick && onClick();
                                }}
                                className="bg-green-500/10 text-green-400 border border-green-500/20 px-4 py-2 rounded-lg font-bold text-sm hover:bg-green-500/20 transition-all shadow-lg whitespace-nowrap"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                {course.progress > 0 ? 'Resume Course' : 'Start Learning'}
                            </motion.button>
                        ) : (
                            <motion.button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEnroll && onEnroll(course);
                                }}
                                className="bg-white text-black px-4 py-2 rounded-lg font-bold text-sm hover:bg-cyan-50 transition-all shadow-lg hover:shadow-cyan-500/20 whitespace-nowrap"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Enroll
                            </motion.button>
                        )}

                        {/* Delete Button for Owner */}
                        {onDelete && (course.isOwner || course.creator?.name === 'You') && (
                            <motion.button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(course);
                                }}
                                className="p-2 text-gray-400 hover:text-red-400 bg-neutral-800 rounded-lg hover:bg-neutral-700 transition-colors"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                title="Delete Course"
                            >
                                <IconTrash size={18} />
                            </motion.button>
                        )}
                    </div>
                </div>
            </div>

            {/* Enhanced Shadow on Hover */}
            <div className="absolute inset-0 shadow-lg group-hover:shadow-2xl group-hover:shadow-cyan-500/10 transition-shadow duration-300 pointer-events-none rounded-2xl" />
        </motion.div>
    );
}
