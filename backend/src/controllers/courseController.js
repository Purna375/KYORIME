const logger = require('../utils/logger');
const { supabaseAdmin } = require('../config/supabase');
const { OpenAI } = require('openai');

// Initialize OpenAI client with Hugging Face endpoint
const courseClient = new OpenAI({
  baseURL: 'https://router.huggingface.co/v1',
  apiKey: process.env.HUGGINGFACE_API_KEY,
});

/**
 * Generate course with chapters using AI
 */
const generateCourse = async (req, res) => {
  try {
    const { userId, name, description, numberOfChapters, includeVideo, difficultyLevel, category } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: 'Course name is required',
      });
    }

    logger.info(`Generating course: ${name} with ${numberOfChapters} chapters`);

    // Build prompt for course generation
    const prompt = `You are an expert course creator and educator. Generate a comprehensive course structure with detailed chapters.

Course Details:
- Name: ${name}
- Description: ${description || 'No description provided'}
- Number of Chapters: ${numberOfChapters}
- Difficulty Level: ${difficultyLevel}
- Category: ${category || 'General'}
- Include Videos: ${includeVideo ? 'Yes' : 'No'}

Generate a complete course structure in JSON format with the following schema:
{
  "courseName": "string",
  "courseDescription": "string",
  "chapters": [
    {
      "chapterNumber": number,
      "chapterName": "string",
      "duration": "string (e.g., '30 minutes', '1 hour')",
      "topics": ["topic1", "topic2", "topic3"],
      "content": "detailed chapter content description",
      ${includeVideo ? '"videoSearchQuery": "relevant YouTube search query for this chapter",' : ''}
    }
  ]
}

Requirements:
1. Make ${numberOfChapters} chapters that progressively build on each other
2. Each chapter should have 3-5 relevant topics
3. Content should match the ${difficultyLevel} difficulty level
4. Provide estimated duration for each chapter
5. Write detailed content descriptions for each chapter (2-3 paragraphs)
${includeVideo ? '6. Provide specific YouTube search queries that would find relevant tutorial videos for each chapter' : ''}

Return ONLY valid JSON, no additional text or markdown formatting.`;

    const startTime = Date.now();

    // Generate course structure using AI
    const completion = await courseClient.chat.completions.create({
      model: 'Qwen/Qwen2.5-72B-Instruct',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 4096,
    });

    const aiResponse = completion.choices[0].message.content.trim();
    const generationTime = Date.now() - startTime;
    logger.info(`Course structure generated in ${generationTime}ms`);

    // Parse AI response
    let courseStructure;
    try {
      // Remove markdown code blocks if present
      const jsonStr = aiResponse.replace(/```json\n?|\n?```/g, '').trim();
      courseStructure = JSON.parse(jsonStr);
    } catch (parseError) {
      logger.error('Failed to parse AI response:', parseError);
      return res.status(500).json({
        success: false,
        error: 'Failed to parse course structure from AI',
      });
    }

    // Create course in database
    const { data: course, error: courseError } = await supabaseAdmin
      .from('courses')
      .insert({
        user_id: userId || 'guest',
        name: courseStructure.courseName || name,
        description: courseStructure.courseDescription || description,
        number_of_chapters: numberOfChapters,
        include_video: includeVideo,
        difficulty_level: difficultyLevel,
        category: category,
        status: 'draft',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (courseError) {
      logger.error('Database error creating course:', courseError);
      return res.status(500).json({
        success: false,
        error: 'Failed to save course to database',
      });
    }

    // Create chapters in database
    const chaptersToInsert = courseStructure.chapters.map((chapter) => ({
      course_id: course.id,
      chapter_number: chapter.chapterNumber,
      chapter_name: chapter.chapterName,
      duration: chapter.duration,
      topics: chapter.topics,
      content: chapter.content,
      video_url: chapter.videoSearchQuery || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));

    const { data: chapters, error: chaptersError } = await supabaseAdmin
      .from('chapters')
      .insert(chaptersToInsert)
      .select();

    if (chaptersError) {
      logger.error('Database error creating chapters:', chaptersError);
      // Try to clean up the course if chapters failed
      await supabaseAdmin.from('courses').delete().eq('id', course.id);
      return res.status(500).json({
        success: false,
        error: 'Failed to save chapters to database',
      });
    }

    logger.info(`Course created successfully with ${chapters.length} chapters`);

    res.status(201).json({
      success: true,
      message: 'Course generated successfully',
      data: {
        ...course,
        chapters,
      },
    });
  } catch (error) {
    logger.error('Error in generateCourse:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to generate course',
    });
  }
};

/**
 * Get all courses (with optional filters)
 */
const getCourses = async (req, res) => {
  try {
    const { userId, status, category, difficulty } = req.query;

    let query = supabaseAdmin.from('courses').select('*');

    // Apply filters
    if (userId) query = query.eq('user_id', userId);
    if (status) query = query.eq('status', status);
    if (category) query = query.eq('category', category);
    if (difficulty) query = query.eq('difficulty_level', difficulty);

    // Order by creation date (newest first)
    query = query.order('created_at', { ascending: false });

    const { data: courses, error } = await query;

    if (error) {
      logger.error('Database error fetching courses:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch courses',
      });
    }

    res.json({
      success: true,
      message: 'Courses retrieved successfully',
      data: courses,
    });
  } catch (error) {
    logger.error('Error in getCourses:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch courses',
    });
  }
};

/**
 * Get single course by ID with chapters
 */
const getCourse = async (req, res) => {
  try {
    const { id } = req.params;

    // Get course details
    const { data: course, error: courseError } = await supabaseAdmin
      .from('courses')
      .select('*')
      .eq('id', id)
      .single();

    if (courseError) {
      logger.error('Database error fetching course:', courseError);
      return res.status(404).json({
        success: false,
        error: 'Course not found',
      });
    }

    // Get course chapters
    const { data: chapters, error: chaptersError } = await supabaseAdmin
      .from('chapters')
      .select('*')
      .eq('course_id', id)
      .order('chapter_number', { ascending: true });

    if (chaptersError) {
      logger.error('Database error fetching chapters:', chaptersError);
    }

    res.json({
      success: true,
      message: 'Course retrieved successfully',
      data: {
        ...course,
        chapters: chapters || [],
      },
    });
  } catch (error) {
    logger.error('Error in getCourse:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch course',
    });
  }
};

/**
 * Update course
 */
const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const { data: course, error } = await supabaseAdmin
      .from('courses')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      logger.error('Database error updating course:', error);
      return res.status(404).json({
        success: false,
        error: 'Course not found or update failed',
      });
    }

    res.json({
      success: true,
      message: 'Course updated successfully',
      data: course,
    });
  } catch (error) {
    logger.error('Error in updateCourse:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update course',
    });
  }
};

/**
 * Delete course
 */
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;

    const { error } = await supabaseAdmin
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) {
      logger.error('Database error deleting course:', error);
      return res.status(404).json({
        success: false,
        error: 'Course not found or delete failed',
      });
    }

    res.json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    logger.error('Error in deleteCourse:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete course',
    });
  }
};

/**
 * Get enrolled courses for a user
 */
const getEnrolledCourses = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'userId is required',
      });
    }

    // Get enrollments with course details
    const { data: enrollments, error } = await supabaseAdmin
      .from('enrollments')
      .select(`
        *,
        courses (*)
      `)
      .eq('user_id', userId)
      .order('enrolled_at', { ascending: false });

    if (error) {
      logger.error('Database error fetching enrollments:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to fetch enrolled courses',
      });
    }

    // Format response
    const enrolledCourses = enrollments.map((enrollment) => ({
      ...enrollment.courses,
      enrollmentId: enrollment.id,
      progress: enrollment.progress,
      enrolledAt: enrollment.enrolled_at,
      lastAccessedAt: enrollment.last_accessed_at,
      completedAt: enrollment.completed_at,
    }));

    res.json({
      success: true,
      message: 'Enrolled courses retrieved successfully',
      data: enrolledCourses,
    });
  } catch (error) {
    logger.error('Error in getEnrolledCourses:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch enrolled courses',
    });
  }
};

/**
 * Enroll in a course
 */
const enrollInCourse = async (req, res) => {
  try {
    const { userId, courseId } = req.body;

    if (!userId || !courseId) {
      return res.status(400).json({
        success: false,
        error: 'userId and courseId are required',
      });
    }

    // Check if already enrolled
    const { data: existing } = await supabaseAdmin
      .from('enrollments')
      .select('*')
      .eq('user_id', userId)
      .eq('course_id', courseId)
      .single();

    if (existing) {
      return res.status(400).json({
        success: false,
        error: 'Already enrolled in this course',
      });
    }

    // Create enrollment
    const { data: enrollment, error } = await supabaseAdmin
      .from('enrollments')
      .insert({
        user_id: userId,
        course_id: courseId,
        progress: 0,
        enrolled_at: new Date().toISOString(),
        last_accessed_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      logger.error('Database error creating enrollment:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to enroll in course',
      });
    }

    res.status(201).json({
      success: true,
      message: 'Enrolled in course successfully',
      data: enrollment,
    });
  } catch (error) {
    logger.error('Error in enrollInCourse:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to enroll in course',
    });
  }
};

/**
 * Update enrollment progress
 */
const updateEnrollmentProgress = async (req, res) => {
  try {
    const { id } = req.params;
    const { progress } = req.body;

    if (progress < 0 || progress > 100) {
      return res.status(400).json({
        success: false,
        error: 'Progress must be between 0 and 100',
      });
    }

    const updates = {
      progress,
      last_accessed_at: new Date().toISOString(),
    };

    // If progress is 100%, mark as completed
    if (progress === 100) {
      updates.completed_at = new Date().toISOString();
    }

    const { data: enrollment, error } = await supabaseAdmin
      .from('enrollments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      logger.error('Database error updating enrollment:', error);
      return res.status(404).json({
        success: false,
        error: 'Enrollment not found or update failed',
      });
    }

    res.json({
      success: true,
      message: 'Enrollment progress updated successfully',
      data: enrollment,
    });
  } catch (error) {
    logger.error('Error in updateEnrollmentProgress:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to update enrollment progress',
    });
  }
};

module.exports = {
  generateCourse,
  getCourses,
  getCourse,
  updateCourse,
  deleteCourse,
  getEnrolledCourses,
  enrollInCourse,
  updateEnrollmentProgress,
};
