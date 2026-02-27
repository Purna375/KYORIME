-- Migration: Add question_number column to interview_responses table
-- This is needed to track which question number the response corresponds to

ALTER TABLE interview_responses 
ADD COLUMN IF NOT EXISTS question_number INTEGER;

-- Add index for better query performance
CREATE INDEX IF NOT EXISTS idx_interview_responses_question_number 
ON interview_responses(interview_id, question_number);

-- Add comment for documentation
COMMENT ON COLUMN interview_responses.question_number IS 'The sequential question number in the interview (1-based)';
