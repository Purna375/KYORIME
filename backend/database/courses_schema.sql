-- Courses Schema for Learning Platform
-- This schema defines the database structure for courses, chapters, and enrollments

-- Create courses table
CREATE TABLE IF NOT EXISTS public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  number_of_chapters INTEGER NOT NULL DEFAULT 5,
  include_video BOOLEAN DEFAULT true,
  difficulty_level TEXT CHECK (difficulty_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  category TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create chapters table
CREATE TABLE IF NOT EXISTS public.chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  chapter_number INTEGER NOT NULL,
  chapter_name TEXT NOT NULL,
  duration TEXT, -- e.g., "30 minutes", "1 hour"
  topics TEXT[], -- Array of topics covered in this chapter
  video_url TEXT,
  content TEXT, -- Chapter content/description
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  UNIQUE(course_id, chapter_number)
);

-- Create enrollments table
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  completed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, course_id)
);

-- Create course_views table (for analytics)
CREATE TABLE IF NOT EXISTS public.course_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES public.courses(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_views ENABLE ROW LEVEL SECURITY;

-- Policies for courses table
CREATE POLICY "Users can view published courses" 
  ON public.courses 
  FOR SELECT 
  USING (status = 'published' OR user_id = auth.uid());

CREATE POLICY "Users can create own courses" 
  ON public.courses 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own courses" 
  ON public.courses 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own courses" 
  ON public.courses 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Policies for chapters table
CREATE POLICY "Users can view chapters of accessible courses" 
  ON public.chapters 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.courses 
      WHERE courses.id = chapters.course_id 
      AND (courses.status = 'published' OR courses.user_id = auth.uid())
    )
  );

CREATE POLICY "Course owners can manage chapters" 
  ON public.chapters 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.courses 
      WHERE courses.id = chapters.course_id 
      AND courses.user_id = auth.uid()
    )
  );

-- Policies for enrollments table
CREATE POLICY "Users can view own enrollments" 
  ON public.enrollments 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own enrollments" 
  ON public.enrollments 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own enrollments" 
  ON public.enrollments 
  FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own enrollments" 
  ON public.enrollments 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Policies for course_views table
CREATE POLICY "Anyone can insert course views" 
  ON public.course_views 
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Course owners can view their course analytics" 
  ON public.course_views 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.courses 
      WHERE courses.id = course_views.course_id 
      AND courses.user_id = auth.uid()
    )
  );

-- Create triggers for updated_at
CREATE TRIGGER set_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

CREATE TRIGGER set_chapters_updated_at
  BEFORE UPDATE ON public.chapters
  FOR EACH ROW
  EXECUTE FUNCTION handle_updated_at();

-- Create indexes for better performance
CREATE INDEX idx_courses_user_id ON public.courses(user_id);
CREATE INDEX idx_courses_status ON public.courses(status);
CREATE INDEX idx_courses_category ON public.courses(category);
CREATE INDEX idx_chapters_course_id ON public.chapters(course_id);
CREATE INDEX idx_enrollments_user_id ON public.enrollments(user_id);
CREATE INDEX idx_enrollments_course_id ON public.enrollments(course_id);
CREATE INDEX idx_course_views_course_id ON public.course_views(course_id);

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, UPDATE, DELETE ON public.courses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.chapters TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.enrollments TO authenticated;
GRANT INSERT, SELECT ON public.course_views TO authenticated;

-- Create a function to get course statistics
CREATE OR REPLACE FUNCTION get_course_stats(course_uuid UUID)
RETURNS TABLE (
  total_enrollments BIGINT,
  total_views BIGINT,
  completion_rate NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COUNT(DISTINCT e.id) as total_enrollments,
    COUNT(DISTINCT cv.id) as total_views,
    CASE 
      WHEN COUNT(DISTINCT e.id) > 0 
      THEN ROUND((COUNT(DISTINCT CASE WHEN e.completed_at IS NOT NULL THEN e.id END)::NUMERIC / COUNT(DISTINCT e.id)::NUMERIC) * 100, 2)
      ELSE 0
    END as completion_rate
  FROM public.courses c
  LEFT JOIN public.enrollments e ON e.course_id = c.id
  LEFT JOIN public.course_views cv ON cv.course_id = c.id
  WHERE c.id = course_uuid
  GROUP BY c.id;
END;
$$ LANGUAGE plpgsql;
