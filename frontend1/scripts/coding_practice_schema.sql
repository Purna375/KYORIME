-- coding_practice_schema.sql

-- 1. Practice Problems Table
CREATE TABLE IF NOT EXISTS practice_problems (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    role VARCHAR(255) NOT NULL, -- e.g., 'Backend Developer', 'Data Analyst'
    title VARCHAR(255) NOT NULL,
    difficulty VARCHAR(50) CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    description TEXT NOT NULL,
    input_format TEXT,
    output_format TEXT,
    constraints TEXT,
    starter_code TEXT, -- Optional starter code
    time_limit INT DEFAULT 2000, -- milliseconds
    memory_limit INT DEFAULT 256000, -- kilobytes
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Test Cases Table (Strict validation)
CREATE TABLE IF NOT EXISTS test_cases (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    problem_id UUID REFERENCES practice_problems(id) ON DELETE CASCADE,
    input TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    is_public BOOLEAN DEFAULT FALSE, -- Public: Visible to user; Private: Hidden for scoring
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Submissions Table (History)
CREATE TABLE IF NOT EXISTS submissions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE, -- Assumes Supabase Auth
    problem_id UUID REFERENCES practice_problems(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    language VARCHAR(50) NOT NULL,
    status VARCHAR(50), -- 'Accepted', 'Wrong Answer', 'Runtime Error', 'Compilation Error'
    score INT DEFAULT 0,
    test_cases_passed INT,
    total_test_cases INT,
    execution_time INT, -- milliseconds
    ai_feedback TEXT, -- Stored feedback from AI
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for performance
CREATE INDEX idx_problems_role ON practice_problems(role);
CREATE INDEX idx_submissions_user ON submissions(user_id);
