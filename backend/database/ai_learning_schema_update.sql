-- AI Learning Center Schema Updates
-- Add new columns to support AI-generated courses with YouTube videos

-- Add columns to courses table for AI generation tracking
ALTER TABLE public.courses 
ADD COLUMN IF NOT EXISTS topic TEXT,
ADD COLUMN IF NOT EXISTS duration TEXT,
ADD COLUMN IF NOT EXISTS is_content_generated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS video_included BOOLEAN DEFAULT true;

-- Update chapters table to support AI-generated content and YouTube videos
ALTER TABLE public.chapters 
ADD COLUMN IF NOT EXISTS about TEXT,
ADD COLUMN IF NOT EXISTS is_generated BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS youtube_videos JSONB DEFAULT '[]'::jsonb;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_courses_is_content_generated ON public.courses(is_content_generated);
CREATE INDEX IF NOT EXISTS idx_chapters_is_generated ON public.chapters(is_generated);

-- Comment on new columns
COMMENT ON COLUMN public.courses.topic IS 'Main topic/subject of the course';
COMMENT ON COLUMN public.courses.duration IS 'Estimated total duration (e.g., "1 hour", "2 hours")';
COMMENT ON COLUMN public.courses.is_content_generated IS 'Whether AI has generated full content with videos';
COMMENT ON COLUMN public.courses.video_included IS 'Whether course should include YouTube videos';
COMMENT ON COLUMN public.chapters.about IS 'Brief description/summary of the chapter';
COMMENT ON COLUMN public.chapters.is_generated IS 'Whether chapter content has been AI-generated';
COMMENT ON COLUMN public.chapters.youtube_videos IS 'Array of YouTube video objects with title, videoId, thumbnail, etc.';
