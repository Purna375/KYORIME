-- Create competition_submissions table
CREATE TABLE IF NOT EXISTS competition_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL, 
    answers JSONB NOT NULL DEFAULT '{}', -- { question_id: { answer: ..., score: ... }, ... }
    total_score INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'in_progress', -- in_progress, completed, graded
    started_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP WITH TIME ZONE,
    time_taken INTEGER DEFAULT 0, -- in seconds
    UNIQUE(competition_id, user_id)
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_comp_submissions_comp_id ON competition_submissions(competition_id);
CREATE INDEX IF NOT EXISTS idx_comp_submissions_user_id ON competition_submissions(user_id);