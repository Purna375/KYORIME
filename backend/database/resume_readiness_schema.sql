-- Resume Readiness Analysis Schema

-- Table to store detailed AI analysis of resumes
CREATE TABLE IF NOT EXISTS public.resume_readiness_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL, -- Target role (e.g., "Backend Developer")
  score INTEGER NOT NULL DEFAULT 0, -- Overall readiness score 0-100
  analysis_data JSONB NOT NULL, -- Full JSON response from AI (skills, gaps, evidence, etc.)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Enable Row Level Security
ALTER TABLE public.resume_readiness_analyses ENABLE ROW LEVEL SECURITY;

-- Policies
-- 1. Users can view their own analyses
CREATE POLICY "Users can view own resume analyses" 
  ON public.resume_readiness_analyses FOR SELECT 
  USING (auth.uid() = user_id);

-- 2. Users can insert their own analyses
CREATE POLICY "Users can insert own resume analyses" 
  ON public.resume_readiness_analyses FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- 3. Users can delete their own analyses
CREATE POLICY "Users can delete own resume analyses" 
  ON public.resume_readiness_analyses FOR DELETE 
  USING (auth.uid() = user_id);

-- Grant permissions to authenticated users
GRANT SELECT, INSERT, DELETE ON public.resume_readiness_analyses TO authenticated;
