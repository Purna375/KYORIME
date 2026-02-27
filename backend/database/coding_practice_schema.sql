-- ===================================================================
-- CODING PRACTICE MODULE - DATABASE SCHEMA
-- ===================================================================
-- This schema supports AI-powered coding practice with role-based problems,
-- secure code execution, and job readiness scoring integration.
-- ===================================================================

-- ===================================================================
-- 1. CODING PROBLEMS TABLE
-- ===================================================================
-- Stores AI-generated coding problems (frozen after generation)
CREATE TABLE IF NOT EXISTS coding_problems (
    id SERIAL PRIMARY KEY,
    problem_id VARCHAR(50) UNIQUE NOT NULL,  -- Unique identifier for the problem
    role VARCHAR(100) NOT NULL,              -- Job role (e.g., Backend Developer, Data Analyst)
    competition_type VARCHAR(100),           -- Competition type (e.g., CodeVita, TCS NQT)
    
    -- Problem Content (AI-generated, frozen)
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) NOT NULL,         -- Easy, Medium, Hard
    category VARCHAR(100),                   -- Arrays, DP, Graphs, etc.
    
    -- Problem Specifications
    input_format TEXT NOT NULL,
    output_format TEXT NOT NULL,
    constraints TEXT NOT NULL,
    
    -- Execution Limits
    time_limit INTEGER DEFAULT 2000,         -- milliseconds
    memory_limit INTEGER DEFAULT 256000,     -- kilobytes
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_frozen BOOLEAN DEFAULT FALSE,         -- Once frozen, problem cannot be edited
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Scoring Configuration
    max_score INTEGER DEFAULT 100,
    
    -- AI Generation Metadata
    ai_generation_prompt TEXT,
    ai_model VARCHAR(50) DEFAULT 'llama-3.3-70b-versatile'
);

CREATE INDEX idx_coding_problems_role ON coding_problems(role);
CREATE INDEX idx_coding_problems_difficulty ON coding_problems(difficulty);
CREATE INDEX idx_coding_problems_active ON coding_problems(is_active);

-- ===================================================================
-- 2. TEST CASES TABLE
-- ===================================================================
-- Stores public and private test cases for each problem
CREATE TABLE IF NOT EXISTS coding_test_cases (
    id SERIAL PRIMARY KEY,
    problem_id VARCHAR(50) REFERENCES coding_problems(problem_id) ON DELETE CASCADE,
    
    -- Test Case Data
    input TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    
    -- Test Case Type
    is_public BOOLEAN DEFAULT FALSE,         -- Public test cases shown to user
    is_sample BOOLEAN DEFAULT FALSE,         -- Sample test cases in problem description
    
    -- Execution Configuration
    time_limit INTEGER,                      -- Override problem-level limit if needed
    memory_limit INTEGER,
    
    -- Test Case Metadata
    test_case_number INTEGER NOT NULL,
    weight INTEGER DEFAULT 1,                -- Weight for scoring (some tests worth more)
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(problem_id, test_case_number)
);

CREATE INDEX idx_test_cases_problem ON coding_test_cases(problem_id);
CREATE INDEX idx_test_cases_public ON coding_test_cases(is_public);

-- ===================================================================
-- 3. USER SUBMISSIONS TABLE
-- ===================================================================
-- Stores all code submissions from users
CREATE TABLE IF NOT EXISTS coding_submissions (
    id SERIAL PRIMARY KEY,
    submission_id VARCHAR(50) UNIQUE NOT NULL,
    
    -- User and Problem
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    problem_id VARCHAR(50) REFERENCES coding_problems(problem_id) ON DELETE CASCADE,
    
    -- Submission Details
    language VARCHAR(50) NOT NULL,           -- python, javascript, cpp, java, etc.
    code TEXT NOT NULL,
    
    -- Execution Status
    status VARCHAR(50),                      -- Pending, Running, Completed, Error
    
    -- Overall Results
    total_test_cases INTEGER DEFAULT 0,
    passed_test_cases INTEGER DEFAULT 0,
    failed_test_cases INTEGER DEFAULT 0,
    
    -- Scoring
    score DECIMAL(5,2) DEFAULT 0.00,         -- Score out of 100
    max_score INTEGER DEFAULT 100,
    
    -- Performance Metrics
    avg_execution_time DECIMAL(10,2),        -- Average time across test cases (ms)
    max_execution_time DECIMAL(10,2),        -- Maximum time (ms)
    avg_memory_used DECIMAL(10,2),           -- Average memory (KB)
    max_memory_used DECIMAL(10,2),           -- Maximum memory (KB)
    
    -- Submission Metadata
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    evaluated_at TIMESTAMP,
    
    -- AI Feedback (generated after evaluation)
    ai_feedback_generated BOOLEAN DEFAULT FALSE,
    
    -- Attempt tracking
    attempt_number INTEGER DEFAULT 1
);

CREATE INDEX idx_submissions_user ON coding_submissions(user_id);
CREATE INDEX idx_submissions_problem ON coding_submissions(problem_id);
CREATE INDEX idx_submissions_status ON coding_submissions(status);
CREATE INDEX idx_submissions_user_problem ON coding_submissions(user_id, problem_id);

-- ===================================================================
-- 4. TEST CASE RESULTS TABLE
-- ===================================================================
-- Stores individual test case execution results
CREATE TABLE IF NOT EXISTS coding_test_results (
    id SERIAL PRIMARY KEY,
    submission_id VARCHAR(50) REFERENCES coding_submissions(submission_id) ON DELETE CASCADE,
    test_case_id INTEGER REFERENCES coding_test_cases(id) ON DELETE CASCADE,
    
    -- Execution Results
    status VARCHAR(50) NOT NULL,             -- Accepted, Wrong Answer, TLE, MLE, Runtime Error, Compilation Error
    
    -- Judge0 Response
    judge0_token VARCHAR(100),               -- Judge0 submission token
    
    -- Output Comparison
    actual_output TEXT,
    expected_output TEXT,
    
    -- Performance
    execution_time DECIMAL(10,2),            -- milliseconds
    memory_used DECIMAL(10,2),               -- kilobytes
    
    -- Error Information
    error_message TEXT,
    compile_output TEXT,
    
    -- Scoring
    points_earned INTEGER DEFAULT 0,
    points_possible INTEGER DEFAULT 1,
    
    -- Metadata
    executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_test_results_submission ON coding_test_results(submission_id);
CREATE INDEX idx_test_results_status ON coding_test_results(status);

-- ===================================================================
-- 5. AI FEEDBACK TABLE
-- ===================================================================
-- Stores AI-generated feedback for submissions
CREATE TABLE IF NOT EXISTS coding_ai_feedback (
    id SERIAL PRIMARY KEY,
    submission_id VARCHAR(50) UNIQUE REFERENCES coding_submissions(submission_id) ON DELETE CASCADE,
    
    -- Feedback Content
    overall_analysis TEXT,                   -- General code analysis
    correctness_feedback TEXT,               -- Logic errors and fixes
    optimization_suggestions TEXT,           -- Performance improvements
    best_practices TEXT,                     -- Code quality suggestions
    edge_cases_missed TEXT,                  -- Edge cases not handled
    
    -- Strengths and Weaknesses
    strengths JSONB,                         -- Array of strengths
    weaknesses JSONB,                        -- Array of weaknesses
    
    -- Learning Resources
    recommended_topics JSONB,                -- Topics to study
    similar_problems JSONB,                  -- Similar problems to practice
    
    -- AI Metadata
    ai_model VARCHAR(50) DEFAULT 'llama-3.3-70b-versatile',
    ai_prompt TEXT,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Quality Rating (optional: user can rate feedback)
    user_rating INTEGER CHECK (user_rating >= 1 AND user_rating <= 5)
);

CREATE INDEX idx_ai_feedback_submission ON coding_ai_feedback(submission_id);

-- ===================================================================
-- 6. USER CODING PROGRESS TABLE
-- ===================================================================
-- Tracks user's overall coding practice progress
CREATE TABLE IF NOT EXISTS user_coding_progress (
    id SERIAL PRIMARY KEY,
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    
    -- Overall Statistics
    total_problems_attempted INTEGER DEFAULT 0,
    total_problems_solved INTEGER DEFAULT 0,
    total_submissions INTEGER DEFAULT 0,
    
    -- Score Statistics
    average_score DECIMAL(5,2) DEFAULT 0.00,
    highest_score DECIMAL(5,2) DEFAULT 0.00,
    
    -- Difficulty Breakdown
    easy_solved INTEGER DEFAULT 0,
    medium_solved INTEGER DEFAULT 0,
    hard_solved INTEGER DEFAULT 0,
    
    -- Category Performance (JSONB for flexibility)
    category_stats JSONB DEFAULT '{}'::jsonb,  -- {category: {attempted, solved, avg_score}}
    
    -- Language Statistics
    language_stats JSONB DEFAULT '{}'::jsonb,  -- {language: count}
    
    -- Streaks and Engagement
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date DATE,
    
    -- Job Readiness Integration
    coding_readiness_score DECIMAL(5,2) DEFAULT 0.00,  -- Out of 100
    
    -- Metadata
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_progress_user ON user_coding_progress(user_id);

-- ===================================================================
-- 7. ROLE-BASED PROBLEM SETS TABLE
-- ===================================================================
-- Predefined problem sets for specific roles/competitions
CREATE TABLE IF NOT EXISTS coding_problem_sets (
    id SERIAL PRIMARY KEY,
    set_id VARCHAR(50) UNIQUE NOT NULL,
    
    -- Set Information
    name VARCHAR(255) NOT NULL,
    description TEXT,
    role VARCHAR(100),
    competition_type VARCHAR(100),
    
    -- Problem References
    problem_ids JSONB NOT NULL,              -- Array of problem_ids
    
    -- Set Configuration
    total_problems INTEGER DEFAULT 0,
    estimated_duration INTEGER,              -- minutes
    difficulty_distribution JSONB,           -- {easy: count, medium: count, hard: count}
    
    -- Metadata
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_problem_sets_role ON coding_problem_sets(role);

-- ===================================================================
-- 8. JUDGE0 LANGUAGE MAPPINGS
-- ===================================================================
-- Maps programming languages to Judge0 language IDs
CREATE TABLE IF NOT EXISTS judge0_languages (
    id SERIAL PRIMARY KEY,
    language_name VARCHAR(50) UNIQUE NOT NULL,
    language_id INTEGER NOT NULL,            -- Judge0 language ID
    display_name VARCHAR(50) NOT NULL,
    version VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE
);

-- Insert common languages
INSERT INTO judge0_languages (language_name, language_id, display_name, version) VALUES
    ('python', 71, 'Python', '3.8.1'),
    ('javascript', 63, 'JavaScript (Node.js)', '12.14.0'),
    ('cpp', 54, 'C++ (GCC 9.2.0)', '9.2.0'),
    ('java', 62, 'Java (OpenJDK 13.0.1)', '13.0.1'),
    ('c', 50, 'C (GCC 9.2.0)', '9.2.0'),
    ('csharp', 51, 'C# (Mono 6.6.0.161)', '6.6.0.161'),
    ('go', 60, 'Go', '1.13.5'),
    ('ruby', 72, 'Ruby', '2.7.0'),
    ('rust', 73, 'Rust', '1.40.0'),
    ('typescript', 74, 'TypeScript', '3.7.4')
ON CONFLICT (language_name) DO NOTHING;

-- ===================================================================
-- 9. VIEWS FOR ANALYTICS
-- ===================================================================

-- Leaderboard View
CREATE OR REPLACE VIEW coding_leaderboard AS
SELECT 
    ucp.user_id,
    ucp.total_problems_solved,
    ucp.average_score,
    ucp.coding_readiness_score,
    ucp.current_streak,
    ucp.easy_solved,
    ucp.medium_solved,
    ucp.hard_solved
FROM user_coding_progress ucp
ORDER BY ucp.coding_readiness_score DESC, ucp.total_problems_solved DESC;

-- Problem Statistics View
CREATE OR REPLACE VIEW problem_statistics AS
SELECT 
    cp.problem_id,
    cp.title,
    cp.difficulty,
    cp.category,
    cp.role,
    COUNT(DISTINCT cs.user_id) as total_attempts,
    COUNT(DISTINCT CASE WHEN cs.score = 100 THEN cs.user_id END) as total_solved,
    AVG(cs.score) as average_score,
    AVG(cs.avg_execution_time) as avg_time,
    COUNT(cs.id) as total_submissions
FROM coding_problems cp
LEFT JOIN coding_submissions cs ON cp.problem_id = cs.problem_id
GROUP BY cp.problem_id, cp.title, cp.difficulty, cp.category, cp.role;

-- ===================================================================
-- 10. FUNCTIONS AND TRIGGERS
-- ===================================================================

-- Function to update user coding progress
CREATE OR REPLACE FUNCTION update_user_coding_progress()
RETURNS TRIGGER AS $$
BEGIN
    -- Update progress when a new submission is evaluated
    IF NEW.status = 'Completed' AND (OLD.status IS NULL OR OLD.status != 'Completed') THEN
        INSERT INTO user_coding_progress (user_id)
        VALUES (NEW.user_id)
        ON CONFLICT (user_id) DO NOTHING;
        
        UPDATE user_coding_progress
        SET 
            total_submissions = total_submissions + 1,
            total_problems_attempted = (
                SELECT COUNT(DISTINCT problem_id) 
                FROM coding_submissions 
                WHERE user_id = NEW.user_id
            ),
            total_problems_solved = (
                SELECT COUNT(DISTINCT problem_id) 
                FROM coding_submissions 
                WHERE user_id = NEW.user_id AND score = 100
            ),
            average_score = (
                SELECT AVG(score) 
                FROM coding_submissions 
                WHERE user_id = NEW.user_id AND status = 'Completed'
            ),
            highest_score = GREATEST(
                highest_score,
                NEW.score
            ),
            last_activity_date = CURRENT_DATE,
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = NEW.user_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update progress on submission completion
CREATE TRIGGER trigger_update_coding_progress
AFTER UPDATE ON coding_submissions
FOR EACH ROW
EXECUTE FUNCTION update_user_coding_progress();

-- Function to calculate coding readiness score
CREATE OR REPLACE FUNCTION calculate_coding_readiness_score(p_user_id UUID)
RETURNS DECIMAL(5,2) AS $$
DECLARE
    v_score DECIMAL(5,2);
    v_total_solved INTEGER;
    v_avg_score DECIMAL(5,2);
    v_difficulty_bonus DECIMAL(5,2);
BEGIN
    SELECT 
        total_problems_solved,
        average_score
    INTO 
        v_total_solved,
        v_avg_score
    FROM user_coding_progress
    WHERE user_id = p_user_id;
    
    -- Base score from average performance (50% weight)
    v_score := COALESCE(v_avg_score * 0.5, 0);
    
    -- Volume bonus (30% weight) - max 30 points for 50+ problems
    v_score := v_score + LEAST(30, COALESCE(v_total_solved, 0) * 0.6);
    
    -- Difficulty bonus (20% weight)
    SELECT 
        (easy_solved * 1 + medium_solved * 2 + hard_solved * 3) * 0.2
    INTO v_difficulty_bonus
    FROM user_coding_progress
    WHERE user_id = p_user_id;
    
    v_score := v_score + COALESCE(v_difficulty_bonus, 0);
    
    -- Cap at 100
    v_score := LEAST(100, v_score);
    
    -- Update the score
    UPDATE user_coding_progress
    SET coding_readiness_score = v_score
    WHERE user_id = p_user_id;
    
    RETURN v_score;
END;
$$ LANGUAGE plpgsql;

-- ===================================================================
-- 11. SAMPLE DATA (For Testing)
-- ===================================================================

-- Sample Role-Based Problems (will be generated by AI in production)
INSERT INTO coding_problems (
    problem_id, role, competition_type, title, description, difficulty, category,
    input_format, output_format, constraints, time_limit, memory_limit, is_frozen, max_score
) VALUES 
(
    'CP001',
    'Backend Developer',
    'General',
    'API Rate Limiter',
    'Design a rate limiter that limits the number of requests a user can make within a time window.',
    'Medium',
    'Design',
    'First line: N (number of requests)\nNext N lines: timestamp user_id\n',
    'For each request, print "ALLOW" or "DENY"',
    '1 <= N <= 10^5\n0 <= timestamp <= 10^9\nMax 100 requests per minute per user',
    2000,
    256000,
    TRUE,
    100
),
(
    'CP002',
    'Data Analyst',
    'General',
    'Sales Data Analysis',
    'Given sales data, calculate the total revenue per product category and find the top 3 performing categories.',
    'Easy',
    'Arrays',
    'First line: N (number of sales records)\nNext N lines: product_id category price quantity\n',
    'Print top 3 categories with total revenue in descending order',
    '1 <= N <= 10^4\n0 < price <= 10^6\n0 < quantity <= 1000',
    2000,
    256000,
    TRUE,
    100
)
ON CONFLICT (problem_id) DO NOTHING;

-- Sample Test Cases for CP001
INSERT INTO coding_test_cases (problem_id, input, expected_output, is_public, is_sample, test_case_number, weight) VALUES
('CP001', E'3\n1000 user1\n1050 user1\n2000 user2', E'ALLOW\nALLOW\nALLOW', TRUE, TRUE, 1, 1),
('CP001', E'5\n1000 user1\n1030 user1\n1060 user1\n1090 user1\n1120 user1', E'ALLOW\nALLOW\nALLOW\nDENY\nDENY', TRUE, TRUE, 2, 1)
ON CONFLICT (problem_id, test_case_number) DO NOTHING;

-- Sample Test Cases for CP002
INSERT INTO coding_test_cases (problem_id, input, expected_output, is_public, is_sample, test_case_number, weight) VALUES
('CP002', E'5\nP1 Electronics 500 2\nP2 Clothing 300 3\nP3 Electronics 400 1\nP4 Food 200 5\nP5 Clothing 250 2', E'Electronics 1400\nClothing 1400\nFood 1000', TRUE, TRUE, 1, 1)
ON CONFLICT (problem_id, test_case_number) DO NOTHING;

-- ===================================================================
-- SCHEMA COMPLETE
-- ===================================================================
-- This schema supports:
-- ✓ AI-generated, frozen problems
-- ✓ Public and private test cases
-- ✓ Secure code execution tracking
-- ✓ Rule-based scoring
-- ✓ AI feedback generation
-- ✓ Job readiness integration
-- ✓ Comprehensive analytics
-- ===================================================================
