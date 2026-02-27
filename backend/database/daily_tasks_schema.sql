-- ===================================================================
-- DAILY TASKS MODULE - DATABASE SCHEMA
-- ===================================================================
-- This schema supports real-time generating and tracking of personalized daily
-- tasks (Coding + Aptitude/Quizzes) based on user's job readiness.
-- ===================================================================

CREATE TABLE IF NOT EXISTS daily_tasks (
    id SERIAL PRIMARY KEY,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    
    -- Task Info
    task_type VARCHAR(50) NOT NULL,          -- 'coding', 'aptitude', 'project'
    reference_id VARCHAR(100),               -- 'CP001' or quiz_id
    
    -- Display Info
    title VARCHAR(255) NOT NULL,
    priority VARCHAR(20) NOT NULL,           -- 'high', 'medium', 'low'
    difficulty VARCHAR(20),                  -- 'Easy', 'Medium', 'Hard'
    
    -- Status
    status VARCHAR(50) DEFAULT 'Pending',    -- 'Pending', 'In Progress', 'Completed'
    generated_date DATE DEFAULT CURRENT_DATE,
    
    -- Metadata
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    
    -- Unique constraint: A user should ideally have one set of unique tasks per day
    -- but we allow regenerating, so we won't strictly constrain uniqueness yet,
    -- except maybe preventing duplicates of exact same reference on same day.
    UNIQUE(user_id, task_type, reference_id, generated_date)
);

CREATE INDEX idx_daily_tasks_user_date ON daily_tasks(user_id, generated_date);
CREATE INDEX idx_daily_tasks_status ON daily_tasks(status);
