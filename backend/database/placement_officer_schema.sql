-- ===================================================================
-- PLACEMENT OFFICER PORTAL - DATABASE SCHEMA
-- Kyorime Platform - Training & Placement Officer Management
-- Version: 1.0
-- Created: February 22, 2026
-- ===================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For text search

-- ===================================================================
-- 1. PLACEMENT OFFICERS TABLE
-- Core table for placement officer accounts
-- CONSTRAINT: One college can have only ONE placement officer
-- ===================================================================

CREATE TABLE IF NOT EXISTS placement_officers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    
    -- Personal Information
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    profile_picture_url TEXT,
    
    -- College Information (CRITICAL - 1:1 Relationship)
    college_name TEXT UNIQUE NOT NULL, -- UNIQUE ensures one officer per college
    college_code TEXT UNIQUE,
    department TEXT DEFAULT 'Training & Placement Cell',
    
    -- Contact & Location
    office_address TEXT,
    city TEXT,
    state TEXT,
    pincode TEXT,
    
    -- Account Status
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    is_verified BOOLEAN DEFAULT FALSE,
    email_verified_at TIMESTAMP WITH TIME ZONE,
    
    -- Access Control
    permissions JSONB DEFAULT '{"view_students": true, "manage_drives": true, "export_reports": true, "send_announcements": true}'::jsonb,
    
    -- Activity Tracking
    last_login_at TIMESTAMP WITH TIME ZONE,
    login_count INTEGER DEFAULT 0,
    
    -- Metadata
    metadata JSONB, -- Additional college info, branding preferences, etc.
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    created_by UUID, -- Admin who created this account
    
    -- Ensure unique college-officer mapping
    CONSTRAINT unique_college_officer UNIQUE(college_name)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_placement_officers_college ON placement_officers(college_name);
CREATE INDEX IF NOT EXISTS idx_placement_officers_email ON placement_officers(email);
CREATE INDEX IF NOT EXISTS idx_placement_officers_status ON placement_officers(status);
CREATE INDEX IF NOT EXISTS idx_placement_officers_auth_user ON placement_officers(auth_user_id);
CREATE INDEX IF NOT EXISTS idx_placement_officers_created_at ON placement_officers(created_at);

-- Full-text search index for name and college
CREATE INDEX IF NOT EXISTS idx_placement_officers_search ON placement_officers 
USING gin(to_tsvector('english', full_name || ' ' || college_name || ' ' || email));

-- Comment on table
COMMENT ON TABLE placement_officers IS 'Stores placement officer accounts. One college can have only one officer.';
COMMENT ON COLUMN placement_officers.college_name IS 'UNIQUE constraint ensures 1:1 college-officer relationship';
COMMENT ON COLUMN placement_officers.permissions IS 'JSON object defining what actions this officer can perform';

-- ===================================================================
-- 2. UPDATE USER_PROFILES TABLE
-- Link students to their placement officer's college
-- ===================================================================

-- Add placement_officer_id if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'user_profiles' AND column_name = 'placement_officer_id'
    ) THEN
        ALTER TABLE user_profiles ADD COLUMN placement_officer_id UUID REFERENCES placement_officers(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_user_profiles_placement_officer ON user_profiles(placement_officer_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_college ON user_profiles(college_name);

-- Comment
COMMENT ON COLUMN user_profiles.placement_officer_id IS 'Links student to their college placement officer';

-- ===================================================================
-- 3. STUDENT PERFORMANCE ANALYTICS TABLE
-- Cached/aggregated performance data for fast dashboard queries
-- Updated via cron jobs or triggers
-- ===================================================================

CREATE TABLE IF NOT EXISTS student_performance_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    placement_officer_id UUID NOT NULL REFERENCES placement_officers(id) ON DELETE CASCADE,
    college_name TEXT NOT NULL,
    
    -- Performance Metrics (Cached/Aggregated)
    overall_score INTEGER DEFAULT 0 CHECK (overall_score >= 0 AND overall_score <= 100),
    job_readiness_score INTEGER CHECK (job_readiness_score >= 0 AND job_readiness_score <= 100),
    coding_practice_score INTEGER CHECK (coding_practice_score >= 0 AND coding_practice_score <= 100),
    competition_score INTEGER CHECK (competition_score >= 0 AND competition_score <= 100),
    
    -- Activity Metrics
    total_competitions INTEGER DEFAULT 0,
    competitions_won INTEGER DEFAULT 0,
    total_coding_problems INTEGER DEFAULT 0,
    problems_solved INTEGER DEFAULT 0,
    total_assessments INTEGER DEFAULT 0,
    assessments_completed INTEGER DEFAULT 0,
    
    -- Course Progress
    courses_enrolled INTEGER DEFAULT 0,
    courses_completed INTEGER DEFAULT 0,
    total_learning_hours DECIMAL(10,2) DEFAULT 0,
    
    -- Placement Status
    placement_status TEXT DEFAULT 'seeking' CHECK (placement_status IN ('seeking', 'placed', 'not_interested', 'higher_studies')),
    company_placed TEXT,
    package_lpa DECIMAL(10,2),
    placement_date DATE,
    
    -- Resume Status
    resume_uploaded BOOLEAN DEFAULT FALSE,
    resume_score INTEGER CHECK (resume_score >= 0 AND resume_score <= 100),
    last_resume_update TIMESTAMP WITH TIME ZONE,
    
    -- Last Activity
    last_active_at TIMESTAMP WITH TIME ZONE,
    
    -- Calculated at
    calculated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    
    UNIQUE(user_id, placement_officer_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_student_analytics_officer ON student_performance_analytics(placement_officer_id);
CREATE INDEX IF NOT EXISTS idx_student_analytics_college ON student_performance_analytics(college_name);
CREATE INDEX IF NOT EXISTS idx_student_analytics_user ON student_performance_analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_student_analytics_placement_status ON student_performance_analytics(placement_status);
CREATE INDEX IF NOT EXISTS idx_student_analytics_overall_score ON student_performance_analytics(overall_score DESC);
CREATE INDEX IF NOT EXISTS idx_student_analytics_last_active ON student_performance_analytics(last_active_at DESC);

-- Comments
COMMENT ON TABLE student_performance_analytics IS 'Cached performance metrics for fast dashboard queries. Updated via cron jobs.';
COMMENT ON COLUMN student_performance_analytics.overall_score IS 'Weighted average of all scores (0-100)';

-- ===================================================================
-- 4. OFFICER ACTIVITY LOGS TABLE
-- Audit trail for all officer actions
-- ===================================================================

CREATE TABLE IF NOT EXISTS officer_activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    placement_officer_id UUID NOT NULL REFERENCES placement_officers(id) ON DELETE CASCADE,
    
    -- Action Details
    action_type TEXT NOT NULL, -- 'login', 'logout', 'export_report', 'create_drive', 'view_student', etc.
    action_description TEXT,
    
    -- Entity Information
    entity_type TEXT, -- 'student', 'drive', 'report', 'competition'
    entity_id UUID,
    
    -- Request Information
    ip_address INET,
    user_agent TEXT,
    request_method TEXT, -- GET, POST, PUT, DELETE
    request_path TEXT,
    
    -- Response Information
    status_code INTEGER,
    response_time_ms INTEGER,
    
    -- Metadata
    metadata JSONB,
    
    -- Timestamp
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_officer_logs_officer ON officer_activity_logs(placement_officer_id);
CREATE INDEX IF NOT EXISTS idx_officer_logs_action ON officer_activity_logs(action_type);
CREATE INDEX IF NOT EXISTS idx_officer_logs_created ON officer_activity_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_officer_logs_entity ON officer_activity_logs(entity_type, entity_id);

-- Comments
COMMENT ON TABLE officer_activity_logs IS 'Audit trail of all placement officer actions for security and compliance';

-- ===================================================================
-- 5. OFFICER ANNOUNCEMENTS TABLE
-- College-specific announcements sent by officers
-- ===================================================================

CREATE TABLE IF NOT EXISTS officer_announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    placement_officer_id UUID NOT NULL REFERENCES placement_officers(id) ON DELETE CASCADE,
    college_name TEXT NOT NULL,
    
    -- Announcement Details
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
    
    -- Target Audience
    target_audience JSONB DEFAULT '{"all": true}'::jsonb, -- {"all": true} or {"branches": ["CSE"], "years": [2024]}
    
    -- Scheduling
    scheduled_at TIMESTAMP WITH TIME ZONE,
    published_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    
    -- Status
    status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published', 'expired', 'deleted')),
    
    -- Metrics
    total_recipients INTEGER DEFAULT 0,
    total_read INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_officer_announcements_officer ON officer_announcements(placement_officer_id);
CREATE INDEX IF NOT EXISTS idx_officer_announcements_college ON officer_announcements(college_name);
CREATE INDEX IF NOT EXISTS idx_officer_announcements_status ON officer_announcements(status);
CREATE INDEX IF NOT EXISTS idx_officer_announcements_published ON officer_announcements(published_at DESC);

-- Comments
COMMENT ON TABLE officer_announcements IS 'College-specific announcements created by placement officers';

-- ===================================================================
-- 8. TRIGGERS
-- ===================================================================

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_placement_officers_updated_at BEFORE UPDATE ON placement_officers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_officer_announcements_updated_at BEFORE UPDATE ON officer_announcements 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===================================================================
-- 9. ROW LEVEL SECURITY (RLS) POLICIES
-- ===================================================================

-- Enable RLS on all tables
ALTER TABLE placement_officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_performance_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE officer_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE officer_announcements ENABLE ROW LEVEL SECURITY;

-- Policy: Officers can view their own data
CREATE POLICY "Officers can view own data" ON placement_officers
    FOR SELECT USING (auth.uid() = auth_user_id);

CREATE POLICY "Officers can update own data" ON placement_officers
    FOR UPDATE USING (auth.uid() = auth_user_id);

-- Policy: Officers can view their own logs
CREATE POLICY "Officers can view own logs" ON officer_activity_logs
    FOR SELECT USING (
        placement_officer_id IN (
            SELECT id FROM placement_officers WHERE auth_user_id = auth.uid()
        )
    );

-- Policy: Officers can manage their announcements
CREATE POLICY "Officers can manage announcements" ON officer_announcements
    FOR ALL USING (
        placement_officer_id IN (
            SELECT id FROM placement_officers WHERE auth_user_id = auth.uid()
        )
    );

-- Service role can do everything (for backend API)
CREATE POLICY "Service role full access" ON placement_officers
    FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access analytics" ON student_performance_analytics
    FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access logs" ON officer_activity_logs
    FOR ALL TO service_role USING (true);

CREATE POLICY "Service role full access announcements" ON officer_announcements
    FOR ALL TO service_role USING (true);

-- ===================================================================
-- 10. HELPER FUNCTIONS
-- ===================================================================

-- Function to auto-link students to their college's placement officer
CREATE OR REPLACE FUNCTION link_student_to_officer()
RETURNS TRIGGER AS $$
BEGIN
    -- Find placement officer for this college
    UPDATE user_profiles
    SET placement_officer_id = (
        SELECT id FROM placement_officers 
        WHERE college_name = NEW.college_name 
        LIMIT 1
    )
    WHERE id = NEW.id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger
CREATE TRIGGER trigger_link_student_to_officer
    AFTER INSERT OR UPDATE OF college_name ON user_profiles
    FOR EACH ROW
    WHEN (NEW.college_name IS NOT NULL)
    EXECUTE FUNCTION link_student_to_officer();

-- ===================================================================
-- 11. SAMPLE DATA (Optional - for testing)
-- ===================================================================

-- Uncomment below to insert sample placement officer
/*
INSERT INTO placement_officers (
    auth_user_id,
    full_name,
    email,
    college_name,
    college_code,
    phone,
    city,
    state,
    status,
    is_verified
) VALUES (
    NULL, -- Will be populated after auth user is created
    'Dr. Rajesh Kumar',
    'tpo@mitcollege.edu',
    'MIT College of Engineering',
    'MIT',
    '+91-9876543210',
    'Pune',
    'Maharashtra',
    'active',
    true
) ON CONFLICT (email) DO NOTHING;
*/

-- ===================================================================
-- 12. GRANTS & PERMISSIONS
-- ===================================================================

-- Grant permissions to authenticated users
GRANT SELECT ON placement_officers TO authenticated;

-- Grant full access to service role (backend API)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- ===================================================================
-- MIGRATION COMPLETE
-- ===================================================================

-- Verify tables created
DO $$
DECLARE
    table_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO table_count
    FROM information_schema.tables
    WHERE table_schema = 'public'
    AND table_name IN (
        'placement_officers',
        'student_performance_analytics',
        'officer_activity_logs',
        'officer_announcements'
    );
    
    RAISE NOTICE 'Placement Officer Portal migration complete!';
    RAISE NOTICE '% tables verified', table_count;
END $$;

-- End of migration script
