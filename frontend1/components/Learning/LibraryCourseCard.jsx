import React from 'react';
import { motion } from 'framer-motion';
import {
    IconBook,
    IconClock,
    IconTrophy,
    IconVideo,
    IconPlayerPlayFilled
} from '@tabler/icons-react';

import { IconLoader2 } from '@tabler/icons-react';

export default function LibraryCourseCard({ course, onClick }) {
    const [isNavigating, setIsNavigating] = React.useState(false);

    const getDifficultyColor = (difficulty) => {
        const colors = {
            beginner: 'bg-green-500/10 text-green-400 border-green-500/20',
            intermediate: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
            advanced: 'bg-red-500/10 text-red-400 border-red-500/20',
            expert: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
        };
        return colors[difficulty?.toLowerCase()] || colors.beginner;
    };

    const progress = course.progress || 0;
    const isStarted = progress > 0;
    const isCompleted = progress === 100;

    return (
        <motion.div
            onClick={onClick}
            className="relative bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden cursor-pointer group flex flex-col"
            style={{ width: '340px', height: '450px' }}
            whileHover={{ scale: 1.02, y: -4 }}
            transition={{ duration: 0.2 }}
        >
            {/* Background/Hover Effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/0 via-blue-500/0 to-purple-500/0 group-hover:from-cyan-500/5 group-hover:via-blue-500/5 group-hover:to-purple-500/5 transition-all duration-300" />
            <div className="absolute inset-0 border-2 border-transparent group-hover:border-cyan-500/30 rounded-2xl transition-all duration-300" />

            {/* Card Content */}
            <div className="relative flex-1 flex flex-col p-6">

                {/* Header Section */}
                <div className="mb-4">
                    <div className="flex justify-between items-start mb-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${getDifficultyColor(course.difficulty)}`}>
                            {course.difficulty}
                        </span>
                        {course.videoIncluded && (
                            <div className="p-1.5 bg-red-500/10 rounded-lg border border-red-500/20 text-red-400" title="Includes Video">
                                <IconVideo size={14} />
                            </div>
                        )}
                    </div>

                    <h3 className="text-lg font-bold text-white line-clamp-2 mb-2 group-hover:text-cyan-400 transition-colors">
                        {course.title}
                    </h3>

                    <p className="text-sm text-gray-400 line-clamp-2">
                        {course.description}
                    </p>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <IconBook size={16} className="text-purple-400" />
                        <span>{course.chapters?.length || 0} Chapters</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                        <IconClock size={16} className="text-orange-400" />
                        <span>{course.duration}</span>
                    </div>
                </div>

                {/* Spacer to push footer down */}
                <div className="flex-1" />

                {/* Progress Section */}
                <div className="mt-auto">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-medium text-gray-400">Progress</span>
                        <span className="text-sm font-bold text-white">{progress}%</span>
                    </div>

                    <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
                        <motion.div
                            className={`h-full ${isCompleted ? 'bg-green-500' : 'bg-gradient-to-r from-cyan-500 to-blue-500'}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                        />
                    </div>
                </div>
            </div>

            {/* Footer / Action Button */}
            <div className="relative p-4 bg-neutral-950/50 border-t border-neutral-800">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setIsNavigating(true);
                        if (onClick) onClick();
                    }}
                    disabled={isNavigating}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold transition-all ${isCompleted
                        ? 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20'
                        : 'bg-white text-black hover:bg-cyan-50 disabled:opacity-70 disabled:cursor-not-allowed'
                        }`}
                >
                    {isNavigating ? (
                        <IconLoader2 size={16} className="animate-spin" />
                    ) : isCompleted ? (
                        <>
                            <IconTrophy size={18} />
                            Completed
                        </>
                    ) : (
                        <>
                            <IconPlayerPlayFilled size={16} />
                            {isStarted ? 'Resume Course' : 'Start Learning'}
                        </>
                    )}
                </button>
            </div>
        </motion.div>
    );
}
