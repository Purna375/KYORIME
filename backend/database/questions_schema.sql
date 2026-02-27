-- Table for storing generated questions
CREATE TABLE IF NOT EXISTS competition_questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
    section_id UUID REFERENCES competition_sections(id) ON DELETE CASCADE,
    
    question_text TEXT NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'MCQ', 'CODING', 'DESCRIPTIVE'
    
    -- For MCQs
    options JSONB, -- Array of strings e.g. ["Option A", "Option B"...]
    correct_option INTEGER, -- Index of correct option (0-3) or string value
    
    -- For Coding
    coding_problem_statement TEXT,
    constraints TEXT,
    sample_input TEXT,
    sample_output TEXT,
    test_cases JSONB, -- Array of {input, output} objects
    
    -- Common
    marks INTEGER DEFAULT 1,
    difficulty VARCHAR(20) DEFAULT 'Medium',
    explanation TEXT,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Permissions
GRANT ALL ON competition_questions TO service_role, authenticated, postgres, anon;

-- Index
CREATE INDEX IF NOT EXISTS idx_comp_questions_section ON competition_questions(section_id);
