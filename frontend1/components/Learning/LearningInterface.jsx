import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github-dark.css';
import axios from 'axios';
import {
    IconChevronLeft,
    IconChevronRight,
    IconCheck, // Changed from IconCircleCheck to IconCheck to match lucide/tabler usage
    IconPlayerPlay,
    IconMenu2,
    IconArrowLeft,
    IconCode,
    IconWand,
    IconLoader2,
    IconLock
} from '@tabler/icons-react';

const YOUTUBE_API_KEY = process.env.NEXT_PUBLIC_YOUTUBE_APIKEY;
const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

// Cache for video searches to avoid repeated API calls
const videoCache = new Map();

// Function to search YouTube for a video
const searchYouTubeVideo = async (query) => {
    // Check cache first
    if (videoCache.has(query)) {
        return videoCache.get(query);
    }

    if (!YOUTUBE_API_KEY) {
        console.warn('YouTube API key not configured');
        return null;
    }

    try {
        const response = await axios.get(`${YOUTUBE_API_BASE}/search`, {
            params: {
                part: 'snippet',
                q: query,
                type: 'video',
                maxResults: 1,
                key: YOUTUBE_API_KEY,
                videoEmbeddable: 'true',
                relevanceLanguage: 'en',
            }
        });

        if (response.data?.items?.length > 0) {
            const videoId = response.data.items[0].id.videoId;
            const embedUrl = `https://www.youtube.com/embed/${videoId}`;

            // Cache the result
            videoCache.set(query, embedUrl);
            return embedUrl;
        }
    } catch (error) {
        console.error('YouTube search error:', error);
    }

    return null;
};

const getEmbedSrc = (chapter, courseName = null) => {
    if (!chapter) return null;

    console.log('Chapter video data:', {
        youtube_videos: chapter.youtube_videos,
        video_url: chapter.video_url
    });

    // Try new schema (array of objects with videoId)
    if (chapter.youtube_videos && Array.isArray(chapter.youtube_videos) && chapter.youtube_videos.length > 0) {
        const firstVideo = chapter.youtube_videos[0];
        if (firstVideo?.videoId) {
            console.log('Using youtube_videos array, videoId:', firstVideo.videoId);
            return `https://www.youtube.com/embed/${firstVideo.videoId}`;
        }
    }

    // Try legacy schema (video_url field)
    if (chapter.video_url) {
        try {
            const url = chapter.video_url.trim();
            console.log('Parsing video_url:', url);

            // Check if it's a URL or a search query
            const isUrl = url.startsWith('http') || url.includes('youtube.com') || url.includes('youtu.be');

            if (isUrl) {
                // It's a URL, extract video ID
                let id = null;

                // Handle different YouTube URL formats
                if (url.includes('youtube.com/watch?v=')) {
                    id = url.split('v=')[1]?.split('&')[0];
                } else if (url.includes('youtube.com/embed/')) {
                    id = url.split('embed/')[1]?.split('?')[0];
                } else if (url.includes('youtu.be/')) {
                    id = url.split('youtu.be/')[1]?.split('?')[0];
                }

                if (id) {
                    console.log('Extracted video ID:', id);
                    return `https://www.youtube.com/embed/${id}`;
                }
            } else if (url.length === 11 && !url.includes('/') && !url.includes('http') && !url.includes(' ')) {
                // Direct video ID (11 characters, no slashes, no spaces)
                console.log('Using direct video ID:', url);
                return `https://www.youtube.com/embed/${url}`;
            } else {
                // It's likely a search query - mark as pending search
                console.log('Detected search query - will search YouTube');
                return 'SEARCH:' + url; // Special marker for search queries
            }
        } catch (e) {
            console.error('Error parsing video URL:', e);
            return null;
        }
    }

    // Fallback: If no explicit video data, assume we need to search
    // This matches the reference project behavior where videos are fetched via search query
    if (courseName) {
        const title = chapter.chapter_name || chapter.title;
        if (title) {
            const autoQuery = `${courseName} ${title}`;
            // console.log('No explicit video URL. Auto-generating search query:', autoQuery);
            return 'SEARCH:' + autoQuery;
        }
    }

    console.log('No video data found for chapter');
    return null;
};

// Utility function to strip markdown code fences
const stripFences = (content) => {
    if (!content) return content;

    // Check if it's a string, if not return as is
    if (typeof content !== 'string') return content;

    let processed = content.trim();

    // Strategy 1: Look for content wrapped in triple backticks (most common AI format)
    // This regex looks for the innermost ``` block or the first one it finds
    // It captures any word after the first ``` (like 'json' or 'markdown') and the content
    const codeBlockRegex = /```[a-zA-Z0-9]*\s*([\s\S]*?)```/g;
    const matches = [...processed.matchAll(codeBlockRegex)];

    if (matches.length > 0) {
        // If there are multiple blocks, and one is significantly larger, use that
        // Otherwise use the first one. This helps if the AI says "Here is the code: ```...``` and explanation: ```...```"
        // But usually for chapters, it's just one big block.
        if (matches.length === 1) {
            return matches[0][1].trim();
        } else {
            // Find the longest match
            const longestMatch = matches.reduce((prev, curr) =>
                curr[1].length > prev[1].length ? curr : prev
            );
            return longestMatch[1].trim();
        }
    }

    // Strategy 2: Fallback for orphaned start fences
    processed = processed.replace(/^```[a-zA-Z0-9]*\s*[\r\n]+/, '');
    processed = processed.replace(/[\r\n]+\s*```\s*$/, '');

    return processed.trim();
};

// Utility function to remove global indentation if present
const dedent = (str) => {
    if (!str) return str;

    // Split into lines
    const lines = str.split('\n');

    // Find all lines that aren't just whitespace
    const nonEmptyLines = lines.filter(line => line.trim().length > 0);
    if (nonEmptyLines.length === 0) return str;

    // IMPORTANT: We need to find the common indentation of lines that 
    // actually start with spaces. If the first line was trimmed 
    // but others weren't, we should ignore the first line's 0-indent.

    const indentationLevels = nonEmptyLines
        .map(line => {
            const match = line.match(/^(\s+)/);
            return match ? match[1].length : 0;
        })
        .filter(indent => indent > 0); // Only care about lines that ARE indented

    if (indentationLevels.length === 0) return str;

    // Use the most common or minimum indentation found in indented lines
    const minIndent = Math.min(...indentationLevels);

    return lines.map(line => {
        if (line.trim().length === 0) return "";
        const match = line.match(/^(\s+)/);
        if (match && match[1].length >= minIndent) {
            return line.slice(minIndent);
        }
        return line;
    }).join('\n');
};

// Utility function to extract content from JSON-wrapped strings
const parseContent = (content) => {
    if (!content) return "";

    let processed = content;

    // Step 1: Handle potential double-encoding or escaping from AI/Database
    if (typeof processed === 'string') {
        // If it starts and ends with quotes, it might be a double-stringified JSON
        if (processed.trim().startsWith('"') && processed.trim().endsWith('"')) {
            try {
                processed = JSON.parse(processed.trim());
            } catch (e) {
                // Not a JSON string, just remove the quotes
                processed = processed.trim().slice(1, -1);
            }
        }

        // Unescape literal \n and \" which often happen with AI output
        processed = processed
            .replace(/\\n/g, '\n')
            .replace(/\\"/g, '"')
            .replace(/\\\\/g, '\\');
    }

    // Step 2: Extract content from markdown code blocks if the whole response is wrapped in one
    processed = stripFences(processed);

    // Step 3: Check if it's a JSON object containing a 'content' field
    if (typeof processed === 'string' && (processed.includes('"content"') || processed.includes('"text"'))) {
        try {
            const jsonMatch = processed.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const parsed = JSON.parse(jsonMatch[0]);
                processed = parsed.content || parsed.text || processed;
            }
        } catch (e) {
            // regex fallback for "content": "..."
            const contentMatch = processed.match(/"content"\s*:\s*"([\s\S]*?)"\s*[,}]/);
            if (contentMatch && contentMatch[1]) {
                processed = contentMatch[1];
            }
        }
    }

    // Step 4: Final formatting cleanup
    if (typeof processed === 'string') {
        // Dedent BEFORE trimming, because trim() on the whole string 
        // can destroy the indentation of the first line but leave it on others.
        processed = dedent(processed);
        processed = processed.trim();

        // One last fence strip in case the inner content was also fenced
        processed = stripFences(processed);
    }

    return processed;
};

const LearningInterface = ({ course, initialProgress, onUpdateProgress, onExit, onGenerateContent, isGenerating }) => {
    // State
    const [activeChapterIndex, setActiveChapterIndex] = useState(-1); // -1 indicates Welcome Screen
    const [completedChapters, setCompletedChapters] = useState(new Set());
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [videoUrls, setVideoUrls] = useState({}); // Cache for searched video URLs

    // Initialize state from props
    useEffect(() => {
        if (course?.chapters) {
            const numCompleted = Math.floor(((initialProgress || 0) / 100) * course.chapters.length);
            const newCompleted = new Set();
            for (let i = 0; i < numCompleted; i++) {
                newCompleted.add(course.chapters[i].id);
            }
            setCompletedChapters(newCompleted);

            // If there's progress, auto-jump to the current chapter (index = numCompleted)
            if (numCompleted > 0) {
                setActiveChapterIndex(Math.min(numCompleted, course.chapters.length - 1));
            }
        }
    }, [course, initialProgress]);

    // Effect to search for videos when chapter changes
    useEffect(() => {
        const loadVideo = async () => {
            if (activeChapterIndex < 0 || !currentChapter) return;

            const embedSrc = getEmbedSrc(currentChapter, course.name || course.title);

            // Check if it's a search query marker
            if (embedSrc && embedSrc.startsWith('SEARCH:')) {
                const searchQuery = embedSrc.replace('SEARCH:', '');
                const chapterId = currentChapter.id;

                // Only search if we haven't already for this chapter
                if (!videoUrls[chapterId]) {
                    console.log('Searching YouTube for:', searchQuery);
                    const videoUrl = await searchYouTubeVideo(searchQuery);
                    if (videoUrl) {
                        setVideoUrls(prev => ({ ...prev, [chapterId]: videoUrl }));
                    }
                }
            }
        };

        loadVideo();
    }, [activeChapterIndex]);

    // Calculate progress percentage
    const progressPercentage = Math.round((completedChapters.size / (course.chapters?.length || 1)) * 100);

    // Handlers
    const handleStart = () => {
        setActiveChapterIndex(0);
    };

    const handleChapterClick = (index) => {
        const isUnlocked = index <= completedChapters.size;
        if (isUnlocked) {
            setActiveChapterIndex(index);
        }
    };

    const handleNext = () => {
        if (activeChapterIndex < (course.chapters?.length || 0) - 1) {
            setActiveChapterIndex(prev => prev + 1);
        }
    };

    const handlePrevious = () => {
        if (activeChapterIndex > 0) {
            setActiveChapterIndex(prev => prev - 1);
        } else {
            setActiveChapterIndex(-1); // Back to welcome
        }
    };

    const handleMarkComplete = () => {
        const currentChapter = course.chapters[activeChapterIndex];
        if (currentChapter) {
            const newCompleted = new Set(completedChapters);
            newCompleted.add(currentChapter.id);
            setCompletedChapters(newCompleted);

            // Notify parent to update API
            const newProgress = Math.round((newCompleted.size / course.chapters.length) * 100);
            onUpdateProgress(newProgress, Array.from(newCompleted));

            // Auto advance
            handleNext();
        }
    };

    const currentChapter = activeChapterIndex >= 0 ? course.chapters[activeChapterIndex] : null;

    return (
        <div className="fixed inset-0 z-[200] bg-neutral-950 flex overflow-hidden">
            {/* LEFT SIDEBAR */}
            <motion.div
                initial={false}
                animate={{ width: isSidebarOpen ? '320px' : '0px' }}
                className="bg-neutral-900 border-r border-neutral-800 flex flex-col relative flex-shrink-0"
            >
                {/* Header */}
                <div className="p-6 border-b border-neutral-800">
                    <button onClick={onExit} className="flex items-center gap-2 text-gray-400 hover:text-white mb-4 transition-colors text-sm">
                        <IconArrowLeft size={16} /> Back to Course
                    </button>
                    <h2 className="text-lg font-bold text-white line-clamp-2 leading-tight">
                        {course.title || course.name}
                    </h2>
                    <p className="text-xs text-gray-500 mt-2">{course.chapters?.length || 0} Chapters</p>
                </div>

                {/* Chapter List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
                    {course.chapters?.map((chapter, index) => {
                        const isActive = activeChapterIndex === index;
                        const isCompleted = completedChapters.has(chapter.id);
                        const isUnlocked = index <= completedChapters.size;

                        return (
                            <button
                                key={chapter.id}
                                onClick={() => handleChapterClick(index)}
                                disabled={!isUnlocked}
                                className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all ${isActive
                                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                    : isUnlocked
                                        ? 'text-gray-400 hover:bg-neutral-800 hover:text-gray-200 cursor-pointer'
                                        : 'text-gray-600 cursor-not-allowed opacity-50'
                                    }`}
                            >
                                <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${isCompleted
                                    ? 'bg-green-500 text-black border-green-500'
                                    : isActive
                                        ? 'border-cyan-500 text-cyan-400'
                                        : isUnlocked
                                            ? 'border-neutral-700 text-gray-400'
                                            : 'border-neutral-800 text-gray-700'
                                    }`}>
                                    {isCompleted ? (
                                        <IconCheck size={12} />
                                    ) : isUnlocked ? (
                                        index + 1
                                    ) : (
                                        <IconLock size={12} />
                                    )}
                                </div>
                                <span className={`text-sm font-medium line-clamp-2 ${isCompleted ? 'text-gray-500 line-through' : ''}`}>
                                    {chapter.title || chapter.chapter_name}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Bottom Progress */}
                <div className="p-6 border-t border-neutral-800 bg-neutral-900">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-xs font-medium text-gray-400">Course Progress</span>
                        <span className="text-sm font-bold text-white">{progressPercentage}%</span>
                    </div>
                    <div className="h-2 bg-neutral-800 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercentage}%` }}
                            transition={{ duration: 0.5 }}
                        />
                    </div>
                </div>
                {/* Sidebar Toggle (Inside Sidebar for better layout or fixed relative to it) */}
                <button
                    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                    className="absolute -right-12 top-6 z-50 p-2 bg-neutral-800 text-white rounded-r-lg shadow-lg border-y border-r border-neutral-700 hover:bg-neutral-700 transition-colors"
                >
                    <IconMenu2 size={20} />
                </button>
            </motion.div>


            {/* RIGHT MAIN CONTENT */}
            <div className="flex-1 flex flex-col h-full bg-neutral-950 overflow-y-auto custom-scrollbar relative">

                <AnimatePresence mode="wait">
                    {activeChapterIndex === -1 ? (
                        /* WELCOME SCREEN */
                        <motion.div
                            key="welcome"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 1.05 }}
                            className="flex-1 flex flex-col items-center justify-center p-12 text-center max-w-2xl mx-auto"
                        >
                            <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center mb-8 shadow-2xl shadow-cyan-500/20">
                                <IconCode size={40} className="text-white" />
                            </div>
                            <h1 className="text-4xl font-bold text-white mb-4">
                                Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">{course.title || course.name}</span>
                            </h1>
                            <p className="text-xl text-gray-400 mb-8 leading-relaxed">
                                {course.description}
                            </p>

                            <div className="p-6 bg-neutral-900 rounded-2xl border border-neutral-800 mb-10 text-left w-full">
                                <h3 className="text-white font-bold mb-3 flex items-center gap-2">
                                    <span className="w-1.5 h-4 bg-cyan-500 rounded-full"></span>
                                    From Talki AI
                                </h3>
                                <p className="text-gray-400 italic">
                                    "Ready to master a new skill? I've crafted this curriculum just for you.
                                    We'll start with the basics and move towards advanced concepts.
                                    Take your time, watch the videos, and practice the code snippets!"
                                </p>
                            </div>

                            <motion.button
                                onClick={handleStart}
                                className="flex items-center gap-3 bg-white text-black px-8 py-4 rounded-xl font-bold text-lg hover:bg-cyan-50 shadow-xl shadow-white/10 transition-transform"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <IconPlayerPlay size={24} />
                                Start Learning
                            </motion.button>
                        </motion.div>
                    ) : (
                        /* CHAPTER CONTENT */
                        <motion.div
                            key={currentChapter?.id || 'chapter'}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="flex flex-col min-h-full"
                        >
                            {/* VIDEO PLAYER SECTION (Top) */}
                            <div className="w-full bg-black aspect-video relative flex items-center justify-center border-b border-neutral-800">
                                {(() => {
                                    const embedSrc = getEmbedSrc(currentChapter, course.name || course.title);

                                    // Check if we have a cached video URL from search
                                    if (videoUrls[currentChapter?.id]) {
                                        return (
                                            <iframe
                                                width="100%"
                                                height="100%"
                                                src={videoUrls[currentChapter.id]}
                                                title={currentChapter.title || currentChapter.chapter_name}
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                                className="w-full h-full"
                                            ></iframe>
                                        );
                                    }

                                    // Check if it's a direct embed URL
                                    if (embedSrc && !embedSrc.startsWith('SEARCH:')) {
                                        return (
                                            <iframe
                                                width="100%"
                                                height="100%"
                                                src={embedSrc}
                                                title={currentChapter.title || currentChapter.chapter_name}
                                                frameBorder="0"
                                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                allowFullScreen
                                                className="w-full h-full"
                                            ></iframe>
                                        );
                                    }

                                    // Check if we're searching
                                    if (embedSrc && embedSrc.startsWith('SEARCH:')) {
                                        return (
                                            <div className="text-center">
                                                <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center mx-auto mb-4 text-cyan-500 animate-pulse">
                                                    <IconPlayerPlay size={32} />
                                                </div>
                                                <p className="text-gray-400 font-medium">Searching for video...</p>
                                            </div>
                                        );
                                    }

                                    // No video available
                                    return (
                                        <div className="text-center">
                                            <div className="w-16 h-16 bg-neutral-900 rounded-full flex items-center justify-center mx-auto mb-4 text-neutral-700">
                                                <IconPlayerPlay size={32} />
                                            </div>
                                            <p className="text-gray-500 font-medium">Video content not available for this chapter</p>
                                        </div>
                                    );
                                })()}
                            </div>

                            {/* CONTENT SECTION (Bottom) */}
                            <div className="flex-1 p-8 max-w-4xl mx-auto w-full">
                                {console.log('📖 Current Chapter Data:', {
                                    id: currentChapter?.id,
                                    title: currentChapter?.title,
                                    hasContent: !!currentChapter?.content,
                                    contentLength: currentChapter?.content?.length,
                                    fullObject: currentChapter
                                })}
                                <div className="mb-8">
                                    <div className="flex items-center gap-3 mb-2 text-cyan-500 text-sm font-bold uppercase tracking-wider">
                                        <span>Chapter {activeChapterIndex + 1}</span>
                                        <span className="w-1 h-1 bg-cyan-700 rounded-full"></span>
                                        <span>{currentChapter?.duration || '10 mins'}</span>
                                    </div>
                                    <h2 className="text-3xl font-bold text-white mb-4">{currentChapter?.title || currentChapter?.chapter_name}</h2>
                                    {currentChapter?.about && (
                                        <p className="text-gray-300 leading-relaxed text-lg border-l-4 border-cyan-500/30 pl-4 py-1 mb-6">
                                            {currentChapter.about}
                                        </p>
                                    )}
                                </div>

                                {/* Content Body */}
                                <div className="prose prose-invert prose-lg max-w-none">
                                    {(() => {
                                        console.log('🔍 Rendering content section');
                                        console.log('🔍 currentChapter?.content exists:', !!currentChapter?.content);
                                        console.log('🔍 Content value:', currentChapter?.content);
                                        console.log('🔍 Content type:', typeof currentChapter?.content);
                                        console.log('🔍 Content length:', currentChapter?.content?.length);

                                        if (currentChapter?.content) {
                                            console.log('✅ RENDERING CONTENT');
                                            return (
                                                <div className="markdown-content">
                                                    <ReactMarkdown
                                                        remarkPlugins={[remarkGfm]}
                                                        rehypePlugins={[rehypeHighlight]}
                                                        components={{
                                                            // Customize heading styles
                                                            h1: ({ node, ...props }) => <h1 className="text-4xl font-bold text-white mb-6 mt-8" {...props} />,
                                                            h2: ({ node, ...props }) => <h2 className="text-3xl font-bold text-cyan-400 mb-4 mt-6" {...props} />,
                                                            h3: ({ node, ...props }) => <h3 className="text-2xl font-semibold text-cyan-300 mb-3 mt-5" {...props} />,
                                                            h4: ({ node, ...props }) => <h4 className="text-xl font-semibold text-gray-200 mb-2 mt-4" {...props} />,
                                                            // Customize paragraph - use div instead to avoid HTML nesting errors with code blocks
                                                            p: ({ node, children, ...props }) => {
                                                                // Check if children contains code blocks (pre/div elements)
                                                                const hasCodeBlock = node?.children?.some(
                                                                    child => child.type === 'element' && (child.tagName === 'code' || child.tagName === 'pre')
                                                                );
                                                                return hasCodeBlock ? (
                                                                    <div className="text-gray-300 leading-relaxed mb-4" {...props}>{children}</div>
                                                                ) : (
                                                                    <p className="text-gray-300 leading-relaxed mb-4" {...props}>{children}</p>
                                                                );
                                                            },
                                                            // Customize code blocks
                                                            code: ({ node, inline, className, children, ...props }) => {
                                                                const match = /language-(\w+)/.exec(className || '');
                                                                return !inline ? (
                                                                    <div className="relative my-4">
                                                                        {match && (
                                                                            <div className="absolute top-0 right-0 px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs font-mono rounded-bl-lg">
                                                                                {match[1]}
                                                                            </div>
                                                                        )}
                                                                        <pre className="bg-neutral-900 p-4 rounded-lg border border-neutral-800 overflow-x-auto">
                                                                            <code className={className} {...props}>
                                                                                {children}
                                                                            </code>
                                                                        </pre>
                                                                    </div>
                                                                ) : (
                                                                    <code className="bg-neutral-800 px-2 py-0.5 rounded text-cyan-400 font-mono text-sm" {...props}>
                                                                        {children}
                                                                    </code>
                                                                );
                                                            },
                                                            // Customize lists
                                                            ul: ({ node, ...props }) => <ul className="list-disc list-inside text-gray-300 mb-4 space-y-2" {...props} />,
                                                            ol: ({ node, ...props }) => <ol className="list-decimal list-inside text-gray-300 mb-4 space-y-2" {...props} />,
                                                            li: ({ node, ...props }) => <li className="ml-4" {...props} />,
                                                            // Customize links
                                                            a: ({ node, ...props }) => <a className="text-cyan-400 hover:text-cyan-300 underline" target="_blank" rel="noopener noreferrer" {...props} />,
                                                            // Customize blockquotes
                                                            blockquote: ({ node, ...props }) => <blockquote className="border-l-4 border-cyan-500 pl-4 italic text-gray-400 my-4" {...props} />,
                                                            // Customize tables
                                                            table: ({ node, ...props }) => <div className="overflow-x-auto my-4"><table className="min-w-full border border-neutral-800" {...props} /></div>,
                                                            th: ({ node, ...props }) => <th className="border border-neutral-800 px-4 py-2 bg-neutral-900 text-cyan-400 font-semibold" {...props} />,
                                                            td: ({ node, ...props }) => <td className="border border-neutral-800 px-4 py-2 text-gray-300" {...props} />,
                                                        }}
                                                    >
                                                        {parseContent(currentChapter.content)}
                                                    </ReactMarkdown>
                                                </div>
                                            );
                                        } else {
                                            console.log('❌ NO CONTENT - Showing warning');
                                            return (
                                                <div className="space-y-6">
                                                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-6">
                                                        <div className="flex items-start gap-4">
                                                            <div className="p-2 bg-amber-500/20 rounded-lg text-amber-500 mt-1">
                                                                <IconWand size={24} />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-xl font-bold text-amber-100 mb-2">Content Not Generated</h3>
                                                                <p className="text-amber-200/80 mb-4">
                                                                    The detailed learning material for this chapter hasn't been generated yet.
                                                                    This can happen if the AI generation process was interrupted or failed for this specific chapter.
                                                                </p>

                                                                {onGenerateContent && (
                                                                    <button
                                                                        onClick={onGenerateContent}
                                                                        disabled={isGenerating}
                                                                        className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black px-5 py-2.5 rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                                                    >
                                                                        {isGenerating ? (
                                                                            <>
                                                                                <IconLoader2 size={18} className="animate-spin" />
                                                                                Generating Content...
                                                                            </>
                                                                        ) : (
                                                                            <>
                                                                                <IconWand size={18} />
                                                                                Generate Missing Content
                                                                            </>
                                                                        )}
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        }
                                    })()}
                                </div>
                            </div>

                            {/* FOOTER NAV */}
                            <div className="sticky bottom-0 bg-neutral-900/80 backdrop-blur-md border-t border-neutral-800 p-4 flex justify-between items-center z-20">
                                <button
                                    onClick={handlePrevious}
                                    className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white transition-colors"
                                >
                                    <IconChevronLeft size={20} /> Previous
                                </button>

                                <div className="flex gap-4">
                                    <button
                                        onClick={handleMarkComplete}
                                        disabled={completedChapters.has(currentChapter?.id)}
                                        className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold transition-all ${completedChapters.has(currentChapter?.id)
                                            ? 'bg-green-500/10 text-green-500 cursor-default border border-green-500/20'
                                            : 'bg-white text-black hover:bg-cyan-50 shadow-lg'
                                            }`}
                                    >
                                        {completedChapters.has(currentChapter?.id) ? (
                                            <>
                                                <IconCheck size={18} /> Completed
                                            </>
                                        ) : (
                                            <>
                                                Mark as Complete <IconCheck size={18} />
                                            </>
                                        )}
                                    </button>

                                    <button
                                        onClick={handleNext}
                                        className="bg-neutral-800 text-white px-4 py-2.5 rounded-lg hover:bg-neutral-700 transition-colors"
                                    >
                                        <IconChevronRight size={20} />
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default LearningInterface;
