-- NEW TABLE for AI-Powered Job Readiness Tool (Snapshot Based)
-- This stores the dynamically generated assessments from Gemini
-- Safe to run - only creates ONE new table

CREATE TABLE IF NOT EXISTS public.job_readiness_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  target_role TEXT NOT NULL,
  resume_url TEXT, -- Optional, if we store the file
  assessment_data JSONB, -- Stores the AI Generated Questions (Aptitude, Technical, Coding)
  user_answers JSONB, -- Stores User's submissions
  score INTEGER,
  feedback JSONB, -- Final Analysis Report
  status TEXT DEFAULT 'pending', -- 'pending', 'completed'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Enable RLS
ALTER TABLE public.job_readiness_sessions ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own readiness sessions" 
  ON public.job_readiness_sessions FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own readiness sessions" 
  ON public.job_readiness_sessions FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own readiness sessions" 
  ON public.job_readiness_sessions FOR UPDATE 
  USING (auth.uid() = user_id);

-- Grant permissions
GRANT ALL ON public.job_readiness_sessions TO authenticated;
