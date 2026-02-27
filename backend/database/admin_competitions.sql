-- Create competitions table
CREATE TABLE IF NOT EXISTS competitions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- Mixed, Coding, Aptitude, Hackathon
    organized_by VARCHAR(255) DEFAULT 'Admin',
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) DEFAULT 'upcoming', -- upcoming, active, completed, cancelled
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create competition_sections table
CREATE TABLE IF NOT EXISTS competition_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
    section_order INTEGER NOT NULL,
    type VARCHAR(50) NOT NULL, -- Coding, Aptitude, Verbal, Logical
    question_count INTEGER NOT NULL DEFAULT 10,
    difficulty VARCHAR(20) NOT NULL DEFAULT 'Medium', -- Easy, Medium, Hard, Mixed
    topics TEXT, -- Comma separated topics
    duration INTEGER DEFAULT 30, -- Duration in minutes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_competitions_status ON competitions(status);
CREATE INDEX IF NOT EXISTS idx_competitions_dates ON competitions(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_competition_sections_comp_id ON competition_sections(competition_id);
