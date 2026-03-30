# AI Learning Center - Backend Integration Complete

## Overview
Complete backend implementation for AI Learning Center with Gemini AI and YouTube API integration following your specified workflow.

## Architecture

### Database Schema (Supabase)
- **courses table**: Stores course metadata
  - Added columns: `topic`, `duration`, `is_content_generated`, `video_included`
- **chapters table**: Stores chapter details
  - Added columns: `about`, `is_generated`, `youtube_videos` (JSONB)
- **enrollments table**: Tracks user course enrollments (existing)

### Backend Services

#### 1. Gemini AI Service (`src/services/geminiService.js`)
- `generateCourseLayout()`: Creates course structure with chapters
- `generateChapterContent()`: Generates detailed content + YouTube search queries

#### 2. YouTube API Service (`src/services/youtubeService.js`)
- `searchVideos()`: Fetches YouTube videos based on search query
- `formatDuration()`: Converts ISO 8601 duration to readable format
- Returns: videoId, title, thumbnail, channel, duration, views

#### 3. AI Learning Controller (`src/controllers/aiLearningController.js`)
Implements the 3-step workflow:

**Step 1: Generate Course Layout** (`POST /api/ai-learning/generate-layout`)
- User clicks "Generate" in modal
- AI generates course structure (name, description, chapters)
- Saves to database with `is_content_generated: false`
- Returns course with chapters for display in Course Layout page

**Step 2: Update Chapter** (`PUT /api/ai-learning/chapters/:chapterId`)
- User clicks "Edit" on a chapter, makes changes, clicks "Save"
- Updates chapter name, about, or duration in database

**Step 3: Generate Course Content** (`POST /api/ai-learning/courses/:courseId/generate-content`)
- User clicks "Generate Course Content" button
- For each chapter:
  - AI generates detailed content (markdown)
  - Fetches 3 YouTube videos using AI-generated search queries
  - Updates chapter with content and videos
- Marks course as `is_content_generated: true` and `status: published`
- Course moves to "Explore" tab

#### Additional Endpoints:
- `GET /api/ai-learning/my-courses`: Get enrolled courses ("Your Courses" tab)
- `GET /api/ai-learning/explore`: Get published courses ("Explore" tab)
- `GET /api/ai-learning/courses/:courseId`: Get single course details

### Frontend API Client (`lib/aiLearningAPI.js`)
Ready-to-use functions for all backend endpoints.

## Workflow Implementation

### Current Flow:
1. **User opens modal** → Fills form (topic, description, difficulty, duration, chapters, video toggle)
2. **Clicks "Generate"** → `generateCourseLayout()` → Course Layout page displays
3. **User reviews/edits chapters** → `updateChapter()` for each edit
4. **Clicks "Generate Course Content"** → `generateCourseContent()` → AI + YouTube videos
5. **Course published** → Appears in "Explore" tab
6. **User enrolls** → Moves to "Your Courses" tab

### Tab Logic:
- **Your Courses**: Shows only enrolled courses (from `enrollments` table)
- **Explore**: Shows all published courses with `is_content_generated: true`

## Database Migration

Run this SQL in your Supabase SQL Editor:

\`\`\`sql
-- Execute the schema update
-- File: backend/database/ai_learning_schema_update.sql

ALTER TABLE public.courses 
ADD COLUMN IF NOT EXISTS topic TEXT,
ADD COLUMN IF NOT EXISTS duration TEXT,
ADD COLUMN IF NOT EXISTS is_content_generated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS video_included BOOLEAN DEFAULT true;

ALTER TABLE public.chapters 
ADD COLUMN IF NOT EXISTS about TEXT,
ADD COLUMN IF NOT EXISTS is_generated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS youtube_videos JSONB DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_courses_is_content_generated ON public.courses(is_content_generated);
CREATE INDEX IF NOT EXISTS idx_chapters_is_generated ON public.chapters(is_generated);
\`\`\`

## Environment Variables (Already Set)
✅ `GEMINI_API_KEY` - Google Gemini API key
✅ `YOUTUBE_APIKEY` - YouTube Data API v3 key
✅ `SUPABASE_URL` - Supabase project URL
✅ `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key

## NPM Packages Installed
\`\`\`bash
npm install @google/generative-ai axios
\`\`\`

## Next Steps for Frontend Integration

### 1. Update CourseGeneratorModal Component
Replace the current mock `handleGenerate` with API call:

\`\`\`javascript
import aiLearningAPI from '@/lib/aiLearningAPI';

const handleGenerate = async () => {
  try {
    setLoading(true);
    const response = await aiLearningAPI.generateCourseLayout({
      topic: data.topic,
      description: data.description,
      difficulty: data.difficulty,
      duration: data.duration,
      chapters: data.chapters,
      video: data.video
    });
    
    onGenerate(response.data); // Pass real course data
  } catch (error) {
    console.error('Failed to generate course:', error);
    // Show error toast
  } finally {
    setLoading(false);
  }
};
\`\`\`

### 2. Update Learning Page (`app/dashboard/learning/page.jsx`)

**Load Courses:**
\`\`\`javascript
const loadData = async () => {
  setIsLoadingProblems(true);
  try {
    const [yourCourses, exploreCourses] = await Promise.all([
      aiLearningAPI.getUserCourses(),
      aiLearningAPI.getExploreCourses()
    ]);
    
    // Combine for display
    setProblems([...yourCourses.data, ...exploreCourses.data]);
  } catch (error) {
    console.error('Failed to load courses:', error);
  } finally {
    setIsLoadingProblems(false);
  }
};
\`\`\`

**Update Chapter (Edit functionality):**
\`\`\`javascript
const handleChapterUpdate = async (chapterId, updates) => {
  try {
    const response = await aiLearningAPI.updateChapter(chapterId, updates);
    // Update local state
    setSelectedProblem(prev => ({
      ...prev,
      chapters: prev.chapters.map(ch => 
        ch.id === chapterId ? response.data : ch
      )
    }));
  } catch (error) {
    console.error('Failed to update chapter:', error);
  }
};
\`\`\`

**Generate Course Content:**
\`\`\`javascript
const handleGenerateContent = async (courseId) => {
  try {
    setGenerating(true);
    const response = await aiLearningAPI.generateCourseContent(courseId);
    // Course is now published, reload data
    await loadData();
    // Navigate back to browse view
    setCurrentView('browse');
  } catch (error) {
    console.error('Failed to generate content:', error);
  } finally {
    setGenerating(false);
  }
};
\`\`\`

### 3. Add Edit Functionality to Course Layout Page

Add state for editing:
\`\`\`javascript
const [editingChapter, setEditingChapter] = useState(null);
const [editData, setEditData] = useState({});

const handleEditClick = (chapter) => {
  setEditingChapter(chapter.id);
  setEditData({
    chapter_name: chapter.chapter_name,
    about: chapter.about,
    duration: chapter.duration
  });
};

const handleSaveEdit = async () => {
  await handleChapterUpdate(editingChapter, editData);
  setEditingChapter(null);
};
\`\`\`

### 4. Add Loading States
- Show spinner during course generation
- Show progress indicator during content generation
- Disable buttons while processing

### 5. Error Handling
- Add toast notifications for errors
- Handle API failures gracefully
- Show user-friendly error messages

## API Response Examples

### Generate Course Layout Response:
\`\`\`json
{
  "success": true,
  "message": "Course layout generated successfully",
  "data": {
    "id": "uuid",
    "name": "Python Programming for Beginners",
    "description": "Comprehensive introduction to Python...",
    "topic": "Python Programming",
    "difficulty_level": "beginner",
    "duration": "1 hour",
    "number_of_chapters": 4,
    "video_included": true,
    "is_content_generated": false,
    "chapters": [
      {
        "id": "uuid",
        "chapter_number": 1,
        "chapter_name": "Introduction to Python",
        "about": "Learn Python basics and setup",
        "duration": "15 minutes",
        "is_generated": false
      }
    ]
  }
}
\`\`\`

### Generate Course Content Response:
\`\`\`json
{
  "success": true,
  "data": {
    "id": "uuid",
    "is_content_generated": true,
    "status": "published",
    "chapters": [
      {
        "id": "uuid",
        "chapter_name": "Introduction to Python",
        "content": "# Introduction\\n\\nPython is...",
        "is_generated": true,
        "youtube_videos": [
          {
            "videoId": "abc123",
            "title": "Python Tutorial for Beginners",
            "thumbnail": "https://...",
            "channelTitle": "Programming with Mosh",
            "duration": "1h 30m",
            "viewCount": "5000000"
          }
        ]
      }
    ]
  }
}
\`\`\`

## Testing the Backend

### 1. Start the backend server:
\`\`\`bash
cd backend
npm run dev
\`\`\`

### 2. Test with Postman/Thunder Client:

**Generate Course Layout:**
\`\`\`
POST https://kyorime.vercel.app/api/ai-learning/generate-layout
Headers: Authorization: Bearer <your-token>
Body:
{
  "topic": "Python Programming",
  "description": "Learn Python from scratch",
  "difficulty": "Beginner",
  "duration": "1 hour",
  "chapters": 4,
  "video": true
}
\`\`\`

**Generate Course Content:**
\`\`\`
POST https://kyorime.vercel.app/api/ai-learning/courses/<course-id>/generate-content
Headers: Authorization: Bearer <your-token>
\`\`\`

## Notes
- Gemini API has rate limits - implement retry logic if needed
- YouTube API has daily quota limits (10,000 units/day)
- Course generation may take 10-30 seconds depending on number of chapters
- Content generation is done in parallel for all chapters for speed

## Files Created/Modified

### Backend:
- ✅ `database/ai_learning_schema_update.sql` - Database schema updates
- ✅ `src/services/geminiService.js` - Gemini AI integration
- ✅ `src/services/youtubeService.js` - YouTube API integration
- ✅ `src/controllers/aiLearningController.js` - Main controller
- ✅ `src/routes/aiLearning.js` - API routes
- ✅ `src/server.js` - Added routes (modified)

### Frontend:
- ✅ `lib/aiLearningAPI.js` - API client
- ⏳ `app/dashboard/learning/page.jsx` - Needs integration
- ⏳ `components/Learning/CourseGeneratorModal.jsx` - Needs integration

Ready for frontend integration! 🚀
