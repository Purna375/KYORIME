-- Schema for cover_letters table
CREATE TABLE IF NOT EXISTS public.cover_letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  title text,
  company_name text,
  job_description text,
  resume_id uuid,
  content text,
  latex_code text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cover_letters_user ON public.cover_letters (user_id);
