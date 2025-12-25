-- Migration for Dynamic AI-Generated Assessments
-- Run this in Supabase SQL Editor

-- 1. Make question_id nullable since questions are AI-generated
ALTER TABLE public.user_assessment_answers 
  ALTER COLUMN question_id DROP NOT NULL;

-- 2. Drop unique constraint (questions not stored in DB)
ALTER TABLE public.user_assessment_answers 
  DROP CONSTRAINT IF EXISTS user_assessment_answers_assessment_id_question_id_key;

-- 3. Ensure custom roles can be added dynamically
-- (job_roles table already supports this)

-- 4. Verify schema
SELECT 
  column_name, 
  is_nullable, 
  data_type 
FROM information_schema.columns 
WHERE table_name = 'user_assessment_answers' 
  AND column_name = 'question_id';
-- Expected: is_nullable = YES
