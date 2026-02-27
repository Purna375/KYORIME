const logger = require('../utils/logger');
const { supabaseAdmin } = require('../config/supabase');
const { generateCourseLayout: generateCourseLayoutAI, generateChapterContent } = require('../services/geminiService');
const { searchVideos, formatDuration } = require('../services/youtubeService');
const { sendEmail } = require('../../services/emailService');

/**
 * Step 1: Generate Course Layout Only (AI generates structure, saves to DB)
 * This is called when user clicks "Generate" in the modal
 */
const createCourse = async (req, res) => {
    try {
        const { topic, description, difficulty, duration, chapters, video } = req.body;
        const userId = req.user?.userId || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            });
        }

        if (!topic) {
            return res.status(400).json({
                success: false,
                error: 'Topic is required'
            });
        }

        logger.info(`Generating course layout for: ${topic}`);

        // Generate course structure using Gemini AI
        const courseData = await generateCourseLayoutAI({
            topic,
            description: description || '',
            level: difficulty || 'Beginner',
            duration: duration || '1 hour',
            numberOfChapters: chapters || 4,
            videoIncluded: video !== false
        });

        // Save course to database
        const { data: course, error: courseError } = await supabaseAdmin
            .from('courses')
            .insert({
                user_id: userId,
                name: courseData.course_name,
                description: courseData.description,
                topic: courseData.topic,
                difficulty_level: (courseData.level || difficulty || 'Beginner').toLowerCase(),
                duration: courseData.duration,
                number_of_chapters: courseData.number_of_chapters,
                video_included: video !== false,
                is_content_generated: false, // Content not generated yet
                status: 'draft',
                category: 'AI Generated',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (courseError) {
            logger.error('Database error creating course:', courseError);
            throw courseError;
        }

        // Save chapters to database
        const chaptersToInsert = courseData.chapters.map((chapter, index) => ({
            course_id: course.id,
            chapter_number: index + 1,
            chapter_name: chapter.chapter_name,
            about: chapter.about,
            duration: chapter.duration,
            is_generated: false, // Content not generated yet
            youtube_videos: [],
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        }));

        const { data: chapters_data, error: chaptersError } = await supabaseAdmin
            .from('chapters')
            .insert(chaptersToInsert)
            .select();

        if (chaptersError) {
            logger.error('Database error creating chapters:', chaptersError);
            // Cleanup course if chapters failed
            await supabaseAdmin.from('courses').delete().eq('id', course.id);
            throw chaptersError;
        }

        logger.info(`Course layout created: ${course.id} with ${chapters_data.length} chapters`);

        res.status(201).json({
            success: true,
            message: 'Course layout generated successfully',
            data: {
                ...course,
                chapters: chapters_data
            }
        });

    } catch (error) {
        logger.error('Error in generateCourseLayout:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to generate course layout'
        });
    }
};

/**
 * Step 2: Update a specific chapter (when user clicks edit and save)
 */
const updateChapter = async (req, res) => {
    try {
        const { chapterId } = req.params;
        const { chapter_name, about, duration } = req.body;

        const updates = {
            updated_at: new Date().toISOString()
        };

        if (chapter_name) updates.chapter_name = chapter_name;
        if (about) updates.about = about;
        if (duration) updates.duration = duration;

        const { data: chapter, error } = await supabaseAdmin
            .from('chapters')
            .update(updates)
            .eq('id', chapterId)
            .select()
            .single();

        if (error) {
            logger.error('Database error updating chapter:', error);
            throw error;
        }

        res.json({
            success: true,
            message: 'Chapter updated successfully',
            data: chapter
        });

    } catch (error) {
        logger.error('Error in updateChapter:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to update chapter'
        });
    }
};

/**
 * Step 3: Generate Full Course Content (AI + YouTube videos)
 * This is called when user clicks "Generate Course Content" button
 */
const generateCourseContent = async (req, res) => {
    try {
        const { courseId } = req.params;

        // Get course details
        const { data: course, error: courseError } = await supabaseAdmin
            .from('courses')
            .select('*')
            .eq('id', courseId)
            .single();

        if (courseError || !course) {
            return res.status(404).json({
                success: false,
                error: 'Course not found'
            });
        }

        // Get all chapters
        const { data: chapters, error: chaptersError } = await supabaseAdmin
            .from('chapters')
            .select('*')
            .eq('course_id', courseId)
            .order('chapter_number', { ascending: true });

        if (chaptersError) {
            throw chaptersError;
        }

        logger.info(`Generating content for course: ${course.name} (${chapters.length} chapters)`);

        // Generate content for each chapter in parallel
        const contentPromises = chapters.map(async (chapter) => {
            try {
                logger.info(`Starting content generation for chapter: ${chapter.chapter_name}`);

                // Generate chapter content using Gemini
                const contentData = await generateChapterContent({
                    courseName: course.name,
                    chapterName: chapter.chapter_name,
                    chapterAbout: chapter.about,
                    level: course.difficulty_level,
                    topic: course.topic
                });

                logger.info(`Content generated successfully for chapter: ${chapter.chapter_name}, length: ${contentData.content?.length || 0}`);

                if (!contentData.content) {
                    throw new Error('AI returned empty content');
                }

                // Fetch YouTube videos if enabled
                let youtubeVideos = [];
                if (course.video_included && contentData.youtube_search_queries) {
                    // Use the first search query to find videos
                    const searchQuery = contentData.youtube_search_queries[0];
                    const videos = await searchVideos(searchQuery, 3);

                    youtubeVideos = videos.map(video => ({
                        title: video.title,
                        videoId: video.videoId,
                        thumbnail: video.thumbnail,
                        channelTitle: video.channelTitle,
                        duration: formatDuration(video.duration),
                        viewCount: video.viewCount
                    }));
                }

                // Update chapter with generated content
                // We attempt to save to both new (youtube_videos JSONB) and legacy (video_url TEXT) columns
                // If storing youtube_videos fails (e.g. column missing), we retry without it.

                const updatePayload = {
                    content: contentData.content,
                    topics: contentData.key_takeaways || [], // Map key_takeaways to topics
                    is_generated: true,
                    updated_at: new Date().toISOString()
                };

                if (youtubeVideos.length > 0) {
                    updatePayload.youtube_videos = youtubeVideos;
                    updatePayload.video_url = `https://www.youtube.com/watch?v=${youtubeVideos[0].videoId}`;
                }

                let updatedChapter;
                let updateError;

                // Attempt 1: Full update
                try {
                    const res = await supabaseAdmin
                        .from('chapters')
                        .update(updatePayload)
                        .eq('id', chapter.id)
                        .select()
                        .single();
                    updatedChapter = res.data;
                    updateError = res.error;
                } catch (e) {
                    updateError = e;
                }

                // Attempt 2: Retry without youtube_videos if it failed (Legacy Schema fallback)
                if (updateError && updatePayload.youtube_videos) {
                    logger.warn(`Primary chapter update failed (likely missing youtube_videos column). Retrying legacy update. Error: ${updateError.message}`);
                    const legacyPayload = { ...updatePayload };
                    delete legacyPayload.youtube_videos;

                    const retryRes = await supabaseAdmin
                        .from('chapters')
                        .update(legacyPayload)
                        .eq('id', chapter.id)
                        .select()
                        .single();
                    updatedChapter = retryRes.data;
                    updateError = retryRes.error;
                }

                if (updateError) {
                    logger.error(`Error updating chapter ${chapter.id}:`, updateError);
                    throw updateError;
                }

                return updatedChapter;

            } catch (error) {
                logger.error(`Error generating content for chapter ${chapter.id}:`, error);
                // Return chapter with error flag
                return {
                    ...chapter,
                    error: 'Content generation failed'
                };
            }
        });

        const updatedChapters = await Promise.all(contentPromises);

        // Check if any chapters failed
        const failedChapters = updatedChapters.filter(ch => ch.error);
        const successfulChapters = updatedChapters.filter(ch => !ch.error);

        logger.info(`Content generation complete: ${successfulChapters.length} succeeded, ${failedChapters.length} failed`);

        if (failedChapters.length > 0) {
            logger.warn('Some chapters failed:', failedChapters.map(ch => ({
                id: ch.id,
                name: ch.chapter_name,
                error: ch.error
            })));
        }

        // Mark course as content generated only if at least some chapters succeeded
        if (successfulChapters.length > 0) {
            const { data: updatedCourse, error: updateCourseError } = await supabaseAdmin
                .from('courses')
                .update({
                    is_content_generated: true,
                    status: 'published',
                    updated_at: new Date().toISOString()
                })
                .eq('id', courseId)
                .select()
                .single();

            if (updateCourseError) {
                logger.error('Error updating course status:', updateCourseError);
            }

            logger.info(`Course content generated successfully: ${courseId}`);

            res.json({
                success: true,
                message: failedChapters.length > 0
                    ? `Course content generated with ${failedChapters.length} chapter(s) failed`
                    : 'Course content generated successfully',
                data: {
                    ...updatedCourse,
                    chapters: updatedChapters
                },
                warnings: failedChapters.length > 0 ? {
                    failedChapters: failedChapters.length,
                    details: failedChapters.map(ch => ch.chapter_name)
                } : undefined
            });
        } else {
            // All chapters failed
            throw new Error('All chapters failed to generate content');
        }

    } catch (error) {
        logger.error('Error in generateCourseContent:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to generate course content'
        });
    }
};

/**
 * Get user's courses (courses CREATED by the user for "Your Courses" tab)
 */
const getUserCourses = async (req, res) => {
    try {
        const userId = req.user?.userId || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            });
        }

        // Get created courses
        const { data: courses, error } = await supabaseAdmin
            .from('courses')
            .select('*, chapters (*)')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            logger.error('Database error fetching created courses:', error);
            throw error;
        }

        // Check enrollment status for these courses
        const courseIds = courses.map(c => c.id);
        let enrollments = [];
        if (courseIds.length > 0) {
            const { data: userEnrollments } = await supabaseAdmin
                .from('enrollments')
                .select('course_id, progress')
                .eq('user_id', userId)
                .in('course_id', courseIds);

            enrollments = userEnrollments || [];
        }

        const enrollmentMap = {};
        enrollments.forEach(e => {
            enrollmentMap[e.course_id] = e.progress;
        });

        const formattedCourses = courses.map(course => ({
            problem_id: course.id,
            title: course.name,
            category: course.category || 'AI Generated',
            difficulty: course.difficulty_level,
            description: course.description,
            duration: course.duration,
            chapters: course.chapters,
            videoIncluded: course.video_included,
            isContentGenerated: course.is_content_generated,
            createdAt: course.created_at,
            isEnrolled: enrollmentMap[course.id] !== undefined,
            progress: enrollmentMap[course.id] || 0,
            isOwner: true,
            // User generated this, so they are the creator
            creator: {
                id: userId,
                name: 'You', // Or fetch user name if needed
                avatar: null
            }
        }));

        res.json({
            success: true,
            data: formattedCourses
        });

    } catch (error) {
        logger.error('Error in getUserCourses:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to fetch user courses'
        });
    }
};

/**
 * Get all published courses (for "Explore" tab)
 */
const getExploreCourses = async (req, res) => {
    try {
        const currentUserId = req.user?.userId || req.user?.id;

        // Get all published courses with content generated, including creator info
        const { data: courses, error } = await supabaseAdmin
            .from('courses')
            .select(`
                *,
                chapters (*)
            `)
            .eq('status', 'published')
            .eq('is_content_generated', true)
            .order('created_at', { ascending: false });

        if (error) {
            logger.error('Database error fetching explore courses:', error);
            throw error;
        }

        // Get enrollment stats
        const courseIds = courses.map(c => c.id);
        const { data: enrollmentCounts } = await supabaseAdmin
            .from('enrollments')
            .select('course_id')
            .in('course_id', courseIds);

        const enrollmentMap = {};
        const totalEnrollmentMap = {}; // Renamed to avoid conflict
        enrollmentCounts?.forEach(e => {
            totalEnrollmentMap[e.course_id] = (totalEnrollmentMap[e.course_id] || 0) + 1;
        });

        // Check user enrollment status and progress
        let userEnrollmentProgressMap = {};
        if (currentUserId) {
            const { data: userEnrollments } = await supabaseAdmin
                .from('enrollments')
                .select('course_id, progress')
                .eq('user_id', currentUserId);

            userEnrollments?.forEach(e => {
                userEnrollmentProgressMap[e.course_id] = e.progress;
            });
        }

        // Fetch Creator Info from Auth Admin
        const { data: { users } } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });

        // Also fetch from user_profiles table as it's more likely to have display names
        const { data: profiles } = await supabaseAdmin
            .from('user_profiles')
            .select('id, full_name, avatar_url');

        const userMap = {};

        // First populate from Auth users
        users?.forEach(u => {
            userMap[u.id] = {
                name: u.user_metadata?.full_name || u.email?.split('@')[0] || 'Unknown',
                avatar: u.user_metadata?.avatar_url
            };
        });

        // Overlay with profiles data
        profiles?.forEach(p => {
            if (p.full_name) {
                userMap[p.id] = {
                    name: p.full_name,
                    avatar: p.avatar_url || (userMap[p.id]?.avatar)
                };
            }
        });

        // Format courses
        const formattedCourses = courses.map(course => {
            const creator = userMap[course.user_id] || { name: 'Anonymous' };
            const isCreatorMe = currentUserId && course.user_id === currentUserId;

            return {
                problem_id: course.id,
                title: course.name,
                category: course.category || 'AI Generated',
                difficulty: course.difficulty_level,
                description: course.description,
                time_limit: course.duration,
                duration: course.duration || 'Unknown', // Fix undefined mins
                role: course.topic,
                attempted: false,
                // Fix chapter mapping
                chapters: (course.chapters || []).map(ch => ({
                    ...ch,
                    title: ch.chapter_name,
                    id: ch.id
                })).sort((a, b) => (a.chapter_number || 0) - (b.chapter_number || 0)),
                videoIncluded: course.video_included,
                isContentGenerated: course.is_content_generated,
                isEnrolled: userEnrollmentProgressMap[course.id] !== undefined,
                progress: userEnrollmentProgressMap[course.id] || 0,
                enrollmentCount: totalEnrollmentMap[course.id] || 0,
                createdAt: course.created_at,
                creator: {
                    id: course.user_id,
                    name: isCreatorMe ? 'You' : (creator.name === 'Unknown' ? 'Anonymous' : creator.name),
                    avatar: creator.avatar
                }
            };
        });

        res.json({
            success: true,
            data: formattedCourses
        });

    } catch (error) {
        logger.error('Error in getExploreCourses:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to fetch explore courses'
        });
    }
};

/**
 * Get user's enrolled courses (for "Library" tab)
 */
const getLibraryCourses = async (req, res) => {
    try {
        const userId = req.user?.userId || req.user?.id;

        if (!userId) {
            return res.status(401).json({
                success: false,
                error: 'User not authenticated'
            });
        }

        const { data: enrollments, error } = await supabaseAdmin
            .from('enrollments')
            .select(`
                *,
                courses (
                    *,
                    chapters (*)
                )
            `)
            .eq('user_id', userId)
            .order('enrolled_at', { ascending: false });

        if (error) {
            logger.error('Database error fetching library courses:', error);
            throw error;
        }

        // Fetch Creator Info from Auth Admin
        const { data: { users } } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
        const userMap = {};
        users?.forEach(u => {
            userMap[u.id] = {
                name: u.user_metadata?.full_name || u.email?.split('@')[0] || 'Unknown',
                avatar: u.user_metadata?.avatar_url
            };
        });

        const formattedCourses = enrollments.map(enrollment => {
            const course = enrollment.courses;
            // Map chapters correctly
            const chapters = (course.chapters || []).map(ch => {
                // Ensure youtube_videos is array
                let videos = ch.youtube_videos;
                if (typeof videos === 'string') {
                    try { videos = JSON.parse(videos); } catch (e) {
                        logger.warn(`Failed to parse youtube_videos for chapter ${ch.id}`);
                        videos = [];
                    }
                }

                return {
                    ...ch,
                    title: ch.chapter_name || ch.title,
                    id: ch.id,
                    youtube_videos: videos || []
                };
            }).sort((a, b) => (a.chapter_number || 0) - (b.chapter_number || 0));

            const creator = userMap[course.user_id] || { name: 'Anonymous' };
            const isCreatorMe = userId && course.user_id === userId;

            return {
                ...course,
                problem_id: course.id,
                title: course.name || course.title,
                chapters: chapters,
                enrollmentId: enrollment.id,
                progress: enrollment.progress || 0,
                enrolledAt: enrollment.enrolled_at,
                isContentGenerated: course.is_content_generated,
                creator: {
                    id: course.user_id,
                    name: isCreatorMe ? 'You' : (creator.name === 'Unknown' ? 'Anonymous' : creator.name),
                    avatar: creator.avatar
                }
            };
        });

        res.json({
            success: true,
            data: formattedCourses
        });

    } catch (error) {
        logger.error('Error in getLibraryCourses:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to fetch library courses'
        });
    }
};

/**
 * Get single course with chapters
 */
const getCourseById = async (req, res) => {
    try {
        const { courseId } = req.params;

        const { data: course, error } = await supabaseAdmin
            .from('courses')
            .select(`
        *,
        chapters (*)
      `)
            .eq('id', courseId)
            .single();

        if (error) {
            logger.error('Database error fetching course:', error);
            return res.status(404).json({
                success: false,
                error: 'Course not found'
            });
        }

        // Check for enrollment if user is authenticated
        const userId = req.user?.userId || req.user?.id;
        let enrollment = null;
        if (userId) {
            const { data: userEnrollment } = await supabaseAdmin
                .from('enrollments')
                .select('*')
                .eq('user_id', userId)
                .eq('course_id', courseId)
                .single();
            enrollment = userEnrollment;
        }

        res.json({
            success: true,
            data: {
                ...course,
                isEnrolled: !!enrollment,
                progress: enrollment?.progress || 0,
                enrollmentId: enrollment?.id
            }
        });

    } catch (error) {
        logger.error('Error in getCourseById:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to fetch course'
        });
    }
};

/**
 * Enroll in a course
 */
const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user?.userId || req.user?.id;

        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }

        // Upsert enrollment (ignore if already exists)
        const { error } = await supabaseAdmin
            .from('enrollments')
            .upsert({
                user_id: userId,
                course_id: courseId,
                progress: 0,
                enrolled_at: new Date()
            }, { onConflict: 'user_id, course_id', ignoreDuplicates: true });

        if (error) throw error;

        // Send course enrollment email
        try {
            const { data: user } = await supabaseAdmin
                .from('users')
                .select('email, full_name')
                .eq('id', userId)
                .single();

            const { data: course } = await supabaseAdmin
                .from('courses')
                .select('title, topic, difficulty, chapters')
                .eq('id', courseId)
                .single();

            if (user && course) {
                const lessonCount = Array.isArray(course.chapters) ? course.chapters.length : 0;
                await sendEmail(user.email, 'courseEnrollment', {
                    userName: user.full_name,
                    courseTitle: course.title,
                    lessonCount: lessonCount,
                    duration: `${lessonCount * 45} minutes`,
                    level: course.difficulty || 'Intermediate'
                });
                logger.info(`✓ Course enrollment email sent to ${user.email}`);
            }
        } catch (emailError) {
            logger.error('Failed to send course enrollment email:', emailError);
        }

        res.json({
            success: true,
            message: 'Enrolled successfully'
        });

    } catch (error) {
        logger.error('Error in enrollCourse:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to enroll'
        });
    }
};

/**
 * Update course progress
 */
const updateProgress = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { progress } = req.body;
        const userId = req.user?.userId || req.user?.id;

        if (!userId) return res.status(401).json({ success: false, error: 'Unauthorized' });

        const { error } = await supabaseAdmin
            .from('enrollments')
            .update({
                progress: progress,
                // last_accessed: new Date() // If column exists
            })
            .eq('user_id', userId)
            .eq('course_id', courseId);

        if (error) throw error;

        // Send lesson complete email (notify on significant progress milestones)
        if (progress >= 100) {
            try {
                const { data: user } = await supabaseAdmin
                    .from('users')
                    .select('email, full_name')
                    .eq('id', userId)
                    .single();

                const { data: course } = await supabaseAdmin
                    .from('courses')
                    .select('title')
                    .eq('id', courseId)
                    .single();

                if (user && course) {
                    await sendEmail(user.email, 'courseCompletion', {
                        userName: user.full_name,
                        courseTitle: course.title,
                        completedDate: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                    });
                    logger.info(`✓ AI Learning course completion email sent to ${user.email}`);
                }
            } catch (emailError) {
                logger.error('Failed to send lesson completion email:', emailError);
            }
        }

        res.json({ success: true });
    } catch (error) {
        logger.error('Error updating progress:', error);
        res.status(500).json({ success: false, error: 'Failed to update progress' });
    }
};

/**
 * Delete a course
 */
const deleteCourse = async (req, res) => {
    try {
        const { courseId } = req.params;
        const userId = req.user?.userId || req.user?.id;

        if (!userId) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }

        // Verify ownership
        const { data: course, error: fetchError } = await supabaseAdmin
            .from('courses')
            .select('user_id')
            .eq('id', courseId)
            .single();

        if (fetchError || !course) {
            return res.status(404).json({ success: false, error: 'Course not found' });
        }

        if (course.user_id !== userId) {
            return res.status(403).json({ success: false, error: 'You do not have permission to delete this course' });
        }

        // Delete course (Cascade should handle chapters/enrollments if configured in DB, 
        // but explicit cleanup is safer if not sure about DB constraints)
        // Assuming DB has ON DELETE CASCADE for foreign keys.

        const { error: deleteError } = await supabaseAdmin
            .from('courses')
            .delete()
            .eq('id', courseId);

        if (deleteError) {
            throw deleteError;
        }

        res.json({
            success: true,
            message: 'Course deleted successfully'
        });

    } catch (error) {
        logger.error('Error deleting course:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to delete course'
        });
    }
};

module.exports = {
    generateCourseLayout: createCourse,
    updateChapter,
    generateCourseContent,
    getUserCourses,
    getExploreCourses,
    getLibraryCourses,
    getCourseById,
    enrollCourse,
    updateProgress,
    deleteCourse
};
