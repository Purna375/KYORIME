-- Job Readiness Assessment Schema
-- This schema handles user profiles, role selection, assessments, and job readiness scoring

-- User Profiles Table (extends base users table)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  -- Personal Information (changeable)
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
  address TEXT,
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'India',
  
  -- College Information (non-changeable after first entry)
  college_name TEXT NOT NULL,
  roll_number TEXT NOT NULL,
  college_locked BOOLEAN DEFAULT FALSE,
  
  -- Additional Info
  graduation_year INTEGER,
  degree TEXT,
  branch TEXT,
  cgpa DECIMAL(3, 2),
  
  -- Profile completion status
  profile_completed BOOLEAN DEFAULT FALSE,
  onboarding_completed BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  
  UNIQUE(email),
  UNIQUE(college_name, roll_number)
);

-- Job Roles Table
CREATE TABLE IF NOT EXISTS public.job_roles (
  id SERIAL PRIMARY KEY,
  role_name TEXT NOT NULL UNIQUE,
  role_category TEXT NOT NULL, -- 'development', 'data_science', 'devops', etc.
  description TEXT,
  required_skills JSONB, -- Array of skills with proficiency levels
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- User Selected Roles
CREATE TABLE IF NOT EXISTS public.user_roles (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id INTEGER NOT NULL REFERENCES public.job_roles(id) ON DELETE CASCADE,
  is_primary BOOLEAN DEFAULT FALSE,
  selected_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  
  UNIQUE(user_id, role_id)
);

-- Assessment Questions Table
CREATE TABLE IF NOT EXISTS public.assessment_questions (
  id SERIAL PRIMARY KEY,
  role_id INTEGER REFERENCES public.job_roles(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type TEXT DEFAULT 'mcq' CHECK (question_type IN ('mcq', 'coding', 'subjective')),
  difficulty_level TEXT NOT NULL CHECK (difficulty_level IN ('basic', 'intermediate', 'advanced')),
  options JSONB, -- Array of options for MCQ [{"text": "...", "is_correct": true/false}]
  correct_answer TEXT,
  skill_tested TEXT NOT NULL, -- Which skill this question tests
  points INTEGER DEFAULT 1,
  time_limit INTEGER DEFAULT 60, -- seconds
  explanation TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- User Assessments Table (tracks each assessment attempt)
CREATE TABLE IF NOT EXISTS public.user_assessments (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id INTEGER NOT NULL REFERENCES public.job_roles(id) ON DELETE CASCADE,
  assessment_type TEXT DEFAULT 'initial' CHECK (assessment_type IN ('initial', 'retake', 'practice')),
  status TEXT DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  completed_at TIMESTAMP WITH TIME ZONE,
  total_questions INTEGER DEFAULT 30,
  correct_answers INTEGER DEFAULT 0,
  total_score INTEGER DEFAULT 0,
  max_score INTEGER DEFAULT 30,
  time_taken INTEGER, -- in seconds
  
  -- Score breakdown by difficulty
  basic_correct INTEGER DEFAULT 0,
  intermediate_correct INTEGER DEFAULT 0,
  advanced_correct INTEGER DEFAULT 0,
  basic_total INTEGER DEFAULT 10,
  intermediate_total INTEGER DEFAULT 10,
  advanced_total INTEGER DEFAULT 10
);

-- User Assessment Answers Table (individual question responses)
CREATE TABLE IF NOT EXISTS public.user_assessment_answers (
  id SERIAL PRIMARY KEY,
  assessment_id INTEGER NOT NULL REFERENCES public.user_assessments(id) ON DELETE CASCADE,
  question_id INTEGER REFERENCES public.assessment_questions(id) ON DELETE CASCADE,
  user_answer TEXT,
  is_correct BOOLEAN,
  time_taken INTEGER, -- seconds for this question
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Job Readiness Score Table
CREATE TABLE IF NOT EXISTS public.job_readiness_scores (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id INTEGER NOT NULL REFERENCES public.job_roles(id) ON DELETE CASCADE,
  assessment_id INTEGER REFERENCES public.user_assessments(id) ON DELETE CASCADE,
  
  -- Overall Score
  overall_score INTEGER NOT NULL, -- 0-1000 scale
  overall_percentage DECIMAL(5, 2),
  
  -- Category Scores
  coding_score INTEGER DEFAULT 0,
  aptitude_score INTEGER DEFAULT 0,
  interview_score INTEGER DEFAULT 0,
  resume_score INTEGER DEFAULT 0,
  project_score INTEGER DEFAULT 0,
  
  -- Skill Gaps
  skill_gaps JSONB, -- Array of skills user needs to improve
  strengths JSONB, -- Array of user's strong skills
  recommendations JSONB, -- Learning recommendations
  
  -- Metadata
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  is_current BOOLEAN DEFAULT TRUE,
  
  UNIQUE(user_id, role_id, is_current)
);

-- User Skills Table (tracks individual skills)
CREATE TABLE IF NOT EXISTS public.user_skills (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  skill_category TEXT, -- 'technical', 'soft_skill', 'domain'
  proficiency_level TEXT CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced', 'expert')),
  proficiency_score INTEGER CHECK (proficiency_score >= 0 AND proficiency_score <= 100),
  acquired_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  last_assessed TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  
  UNIQUE(user_id, skill_name)
);

-- Enable Row Level Security on all tables
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_assessment_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_readiness_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;

-- Policies for user_profiles
CREATE POLICY "Users can view own profile" 
  ON public.user_profiles FOR SELECT 
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
  ON public.user_profiles FOR UPDATE 
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
  ON public.user_profiles FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Policies for job_roles (public read)
CREATE POLICY "Anyone can view job roles" 
  ON public.job_roles FOR SELECT 
  TO authenticated 
  USING (true);

-- Policies for user_roles
CREATE POLICY "Users can view own roles" 
  ON public.user_roles FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own roles" 
  ON public.user_roles FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own roles" 
  ON public.user_roles FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own roles" 
  ON public.user_roles FOR DELETE 
  USING (auth.uid() = user_id);

-- Policies for assessment_questions (public read for users taking assessment)
CREATE POLICY "Authenticated users can view questions" 
  ON public.assessment_questions FOR SELECT 
  TO authenticated 
  USING (true);

-- Policies for user_assessments
CREATE POLICY "Users can view own assessments" 
  ON public.user_assessments FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own assessments" 
  ON public.user_assessments FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own assessments" 
  ON public.user_assessments FOR UPDATE 
  USING (auth.uid() = user_id);

-- Policies for user_assessment_answers
CREATE POLICY "Users can view own answers" 
  ON public.user_assessment_answers FOR SELECT 
  USING (EXISTS (
    SELECT 1 FROM public.user_assessments 
    WHERE id = assessment_id AND user_id = auth.uid()
  ));

CREATE POLICY "Users can insert own answers" 
  ON public.user_assessment_answers FOR INSERT 
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.user_assessments 
    WHERE id = assessment_id AND user_id = auth.uid()
  ));

-- Policies for job_readiness_scores
CREATE POLICY "Users can view own scores" 
  ON public.job_readiness_scores FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scores" 
  ON public.job_readiness_scores FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Policies for user_skills
CREATE POLICY "Users can view own skills" 
  ON public.user_skills FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own skills" 
  ON public.user_skills FOR ALL 
  USING (auth.uid() = user_id);

-- Create updated_at triggers for all tables
CREATE TRIGGER set_user_profiles_updated_at
  BEFORE UPDATE ON public.user_profiles
  FOR EACH ROW EXECUTE FUNCTION handle_updated_at();

-- Insert default job roles
INSERT INTO public.job_roles (role_name, role_category, description, required_skills) VALUES
  ('Full Stack Developer', 'development', 'Develops both frontend and backend applications', 
   '{"skills": [{"name": "JavaScript", "level": "advanced"}, {"name": "React", "level": "intermediate"}, {"name": "Node.js", "level": "intermediate"}, {"name": "Database", "level": "intermediate"}]}'::jsonb),
  ('Frontend Developer', 'development', 'Specializes in user interface development',
   '{"skills": [{"name": "HTML/CSS", "level": "advanced"}, {"name": "JavaScript", "level": "advanced"}, {"name": "React", "level": "advanced"}, {"name": "UI/UX", "level": "intermediate"}]}'::jsonb),
  ('Backend Developer', 'development', 'Develops server-side applications and APIs',
   '{"skills": [{"name": "Node.js", "level": "advanced"}, {"name": "Database", "level": "advanced"}, {"name": "API Design", "level": "advanced"}, {"name": "Security", "level": "intermediate"}]}'::jsonb),
  ('Data Scientist', 'data_science', 'Analyzes data and builds ML models',
   '{"skills": [{"name": "Python", "level": "advanced"}, {"name": "Machine Learning", "level": "advanced"}, {"name": "Statistics", "level": "advanced"}, {"name": "SQL", "level": "intermediate"}]}'::jsonb),
  ('DevOps Engineer', 'devops', 'Manages infrastructure and deployment pipelines',
   '{"skills": [{"name": "Linux", "level": "advanced"}, {"name": "Docker", "level": "advanced"}, {"name": "CI/CD", "level": "advanced"}, {"name": "Cloud", "level": "intermediate"}]}'::jsonb),
  ('Mobile Developer', 'development', 'Develops mobile applications',
   '{"skills": [{"name": "React Native", "level": "advanced"}, {"name": "JavaScript", "level": "advanced"}, {"name": "Mobile UI", "level": "intermediate"}, {"name": "APIs", "level": "intermediate"}]}'::jsonb),
  ('QA Engineer', 'testing', 'Tests and ensures software quality',
   '{"skills": [{"name": "Testing", "level": "advanced"}, {"name": "Automation", "level": "advanced"}, {"name": "Programming", "level": "intermediate"}, {"name": "Debugging", "level": "intermediate"}]}'::jsonb),
  ('UI/UX Designer', 'design', 'Designs user interfaces and experiences',
   '{"skills": [{"name": "Design Tools", "level": "advanced"}, {"name": "User Research", "level": "advanced"}, {"name": "Prototyping", "level": "advanced"}, {"name": "HTML/CSS", "level": "beginner"}]}'::jsonb)
ON CONFLICT (role_name) DO NOTHING;

-- Grant permissions
GRANT SELECT, INSERT, UPDATE ON public.user_profiles TO authenticated;
GRANT SELECT ON public.job_roles TO authenticated;
GRANT ALL ON public.user_roles TO authenticated;
GRANT SELECT ON public.assessment_questions TO authenticated;
GRANT ALL ON public.user_assessments TO authenticated;
GRANT ALL ON public.user_assessment_answers TO authenticated;
GRANT SELECT, INSERT ON public.job_readiness_scores TO authenticated;
GRANT ALL ON public.user_skills TO authenticated;

-- Grant sequence permissions
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
