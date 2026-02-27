-- ===================================================================
-- COMPETITION REGISTRATION SYSTEM - DATABASE SCHEMA
-- Phase 1: Core Registration & Communication System
-- ===================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===================================================================
-- 1. UPDATE COMPETITIONS TABLE
-- ===================================================================
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS rules TEXT;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS eligibility_criteria TEXT;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS prizes JSONB; -- {first: "...", second: "...", third: "..."}
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS max_participants INTEGER;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS registration_start_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS registration_end_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS banner_image_url TEXT;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS difficulty_level VARCHAR(20); -- Easy, Medium, Hard
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS allow_late_submission BOOLEAN DEFAULT false;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS results_published_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS created_by UUID; -- Admin user who created it

-- Update status column to support new lifecycle states
-- Existing values: draft, upcoming, active, completed, cancelled
-- New lifecycle: DRAFT → REGISTRATION_OPEN → REGISTRATION_CLOSED → ACTIVE → COMPLETED → GRADING → RESULTS_PUBLISHED → ARCHIVED

COMMENT ON COLUMN competitions.status IS 'Competition lifecycle: draft, registration_open, registration_closed, active, completed, grading, results_published, archived';

-- ===================================================================
-- 2. COMPETITION REGISTRATIONS TABLE
-- ===================================================================
CREATE TABLE IF NOT EXISTS competition_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'registered', -- registered, cancelled, participated, disqualified
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(competition_id, user_id)
);

-- ===================================================================
-- 3. COMPETITION ANNOUNCEMENTS TABLE
-- ===================================================================
CREATE TABLE IF NOT EXISTS competition_announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_by UUID NOT NULL, -- admin user id
    priority VARCHAR(20) DEFAULT 'normal', -- low, normal, high, urgent
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===================================================================
-- 4. USER NOTIFICATIONS TABLE
-- ===================================================================
CREATE TABLE IF NOT EXISTS user_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- registration_confirmed, reminder, competition_live, results_published, announcement
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP WITH TIME ZONE
);

-- ===================================================================
-- 5. COMPETITION RESULTS TABLE
-- ===================================================================
CREATE TABLE IF NOT EXISTS competition_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competition_id UUID NOT NULL REFERENCES competitions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    rank INTEGER NOT NULL,
    total_score INTEGER NOT NULL,
    time_taken INTEGER, -- in seconds
    accuracy_percentage DECIMAL(5,2),
    percentile DECIMAL(5,2),
    is_winner BOOLEAN DEFAULT false,
    prize_info TEXT,
    certificate_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    published_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(competition_id, user_id)
);

-- ===================================================================
-- 6. UPDATE COMPETITION_QUESTIONS TABLE
-- ===================================================================
ALTER TABLE competition_questions ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 1;
ALTER TABLE competition_questions ADD COLUMN IF NOT EXISTS negative_marking DECIMAL(3,2) DEFAULT 0;

-- ===================================================================
-- 7. UPDATE COMPETITION_SUBMISSIONS TABLE
-- ===================================================================
ALTER TABLE competition_submissions ADD COLUMN IF NOT EXISTS started_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE competition_submissions ADD COLUMN IF NOT EXISTS last_saved_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE competition_submissions ADD COLUMN IF NOT EXISTS attempt_number INTEGER DEFAULT 1;

-- ===================================================================
-- 8. INDEXES FOR PERFORMANCE
-- ===================================================================
CREATE INDEX IF NOT EXISTS idx_registrations_comp_id ON competition_registrations(competition_id);
CREATE INDEX IF NOT EXISTS idx_registrations_user_id ON competition_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON competition_registrations(status);
CREATE INDEX IF NOT EXISTS idx_registrations_comp_user ON competition_registrations(competition_id, user_id);

CREATE INDEX IF NOT EXISTS idx_announcements_comp_id ON competition_announcements(competition_id);
CREATE INDEX IF NOT EXISTS idx_announcements_created_at ON competition_announcements(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON user_notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON user_notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_notifications_comp_id ON user_notifications(competition_id);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON user_notifications(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_results_comp_id ON competition_results(competition_id);
CREATE INDEX IF NOT EXISTS idx_results_rank ON competition_results(competition_id, rank);
CREATE INDEX IF NOT EXISTS idx_results_user_id ON competition_results(user_id);

CREATE INDEX IF NOT EXISTS idx_competitions_status ON competitions(status);
CREATE INDEX IF NOT EXISTS idx_competitions_featured ON competitions(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_competitions_dates ON competitions(start_date, end_date);

-- ===================================================================
-- 9. TRIGGERS FOR UPDATED_AT
-- ===================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_competition_registrations_updated_at
    BEFORE UPDATE ON competition_registrations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_competition_announcements_updated_at
    BEFORE UPDATE ON competition_announcements
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ===================================================================
-- 10. HELPER FUNCTIONS
-- ===================================================================

-- Function to get registration count for a competition
CREATE OR REPLACE FUNCTION get_registration_count(comp_id UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*)
        FROM competition_registrations
        WHERE competition_id = comp_id
        AND status = 'registered'
    );
END;
$$ LANGUAGE plpgsql;

-- Function to check if user is registered
CREATE OR REPLACE FUNCTION is_user_registered(comp_id UUID, usr_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1
        FROM competition_registrations
        WHERE competition_id = comp_id
        AND user_id = usr_id
        AND status = 'registered'
    );
END;
$$ LANGUAGE plpgsql;

-- Function to get competition status based on dates
CREATE OR REPLACE FUNCTION get_competition_status(comp_id UUID)
RETURNS VARCHAR AS $$
DECLARE
    comp_record RECORD;
    current_time TIMESTAMP WITH TIME ZONE := CURRENT_TIMESTAMP;
BEGIN
    SELECT * INTO comp_record
    FROM competitions
    WHERE id = comp_id;

    IF NOT FOUND THEN
        RETURN 'not_found';
    END IF;

    -- Manual overrides take precedence
    IF comp_record.status IN ('draft', 'archived', 'cancelled') THEN
        RETURN comp_record.status;
    END IF;

    -- Auto-determine based on dates
    IF current_time < comp_record.registration_start_date THEN
        RETURN 'draft';
    ELSIF current_time >= comp_record.registration_start_date AND current_time < comp_record.registration_end_date THEN
        RETURN 'registration_open';
    ELSIF current_time >= comp_record.registration_end_date AND current_time < comp_record.start_date THEN
        RETURN 'registration_closed';
    ELSIF current_time >= comp_record.start_date AND current_time < comp_record.end_date THEN
        RETURN 'active';
    ELSIF current_time >= comp_record.end_date THEN
        IF comp_record.results_published_at IS NOT NULL THEN
            RETURN 'results_published';
        ELSE
            RETURN 'completed';
        END IF;
    END IF;

    RETURN comp_record.status;
END;
$$ LANGUAGE plpgsql;

-- ===================================================================
-- 11. ROW LEVEL SECURITY (RLS) POLICIES
-- ===================================================================

-- Enable RLS on new tables
ALTER TABLE competition_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE competition_results ENABLE ROW LEVEL SECURITY;

-- Registrations: Users can view their own, admins can view all
CREATE POLICY "Users can view own registrations"
    ON competition_registrations FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own registrations"
    ON competition_registrations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own registrations"
    ON competition_registrations FOR UPDATE
    USING (auth.uid() = user_id);

-- Notifications: Users can only see their own
CREATE POLICY "Users can view own notifications"
    ON user_notifications FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own notifications"
    ON user_notifications FOR UPDATE
    USING (auth.uid() = user_id);

-- Results: Users can view their own results
CREATE POLICY "Users can view own results"
    ON competition_results FOR SELECT
    USING (auth.uid() = user_id);

-- Public read for published results (leaderboard)
CREATE POLICY "Anyone can view published results"
    ON competition_results FOR SELECT
    USING (published_at IS NOT NULL);

-- ===================================================================
-- 12. NOTIFICATION TYPES ENUM (For reference)
-- ===================================================================
/*
NOTIFICATION TYPES:
- registration_confirmed: "You're registered for {competition_name}!"
- registration_cancelled: "Your registration for {competition_name} has been cancelled"
- competition_reminder_24h: "{competition_name} starts in 24 hours!"
- competition_reminder_1h: "{competition_name} starts in 1 hour!"
- competition_live: "{competition_name} is now live!"
- competition_ending_soon: "{competition_name} ends in 15 minutes!"
- results_published: "Results for {competition_name} are now available!"
- admin_announcement: Custom announcement from admin
- disqualified: "You have been disqualified from {competition_name}"
- winner_announcement: "Congratulations! You won {prize} in {competition_name}!"
*/

-- ===================================================================
-- 13. SAMPLE DATA (Optional - for testing)
-- ===================================================================

-- Insert a sample competition with registration
/*
INSERT INTO competitions (
    title, 
    type, 
    description,
    rules,
    prizes,
    start_date, 
    end_date,
    registration_start_date,
    registration_end_date,
    status,
    max_participants,
    difficulty_level,
    is_featured
) VALUES (
    'Spring Coding Challenge 2026',
    'Coding',
    'Test your coding skills in this exciting competition featuring algorithmic challenges!',
    'No cheating. Use any programming language. Submit within time limit.',
    '{"first": "$500 + Certificate", "second": "$300 + Certificate", "third": "$200 + Certificate"}',
    CURRENT_TIMESTAMP + INTERVAL '7 days',
    CURRENT_TIMESTAMP + INTERVAL '8 days',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP + INTERVAL '6 days',
    'registration_open',
    100,
    'Medium',
    true
);
*/

-- ===================================================================
-- SCHEMA MIGRATION COMPLETE
-- ===================================================================
-- Run this file in your Supabase SQL Editor or via psql
-- Then proceed with backend API implementation
-- ===================================================================
