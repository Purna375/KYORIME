-- ===================================================================
-- OFFICER ANNOUNCEMENTS TABLE MIGRATION
-- ===================================================================
-- This migration creates the officer_announcements table for managing
-- college-specific announcements sent by placement officers
-- ===================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create officer_announcements table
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

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_officer_announcements_officer ON officer_announcements(placement_officer_id);
CREATE INDEX IF NOT EXISTS idx_officer_announcements_college ON officer_announcements(college_name);
CREATE INDEX IF NOT EXISTS idx_officer_announcements_status ON officer_announcements(status);
CREATE INDEX IF NOT EXISTS idx_officer_announcements_published ON officer_announcements(published_at DESC);

-- Add table comment
COMMENT ON TABLE officer_announcements IS 'College-specific announcements created by placement officers';

-- Create or replace the update trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = TIMEZONE('utc', NOW());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add trigger to auto-update updated_at timestamp
DROP TRIGGER IF EXISTS update_officer_announcements_updated_at ON officer_announcements;
CREATE TRIGGER update_officer_announcements_updated_at 
    BEFORE UPDATE ON officer_announcements 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE officer_announcements ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
-- Policy: Officers can view their own announcements
DROP POLICY IF EXISTS "Officers can view own announcements" ON officer_announcements;
CREATE POLICY "Officers can view own announcements" 
    ON officer_announcements FOR SELECT 
    USING (placement_officer_id = auth.uid());

-- Policy: Officers can insert their own announcements
DROP POLICY IF EXISTS "Officers can insert own announcements" ON officer_announcements;
CREATE POLICY "Officers can insert own announcements" 
    ON officer_announcements FOR INSERT 
    WITH CHECK (placement_officer_id = auth.uid());

-- Policy: Officers can update their own announcements
DROP POLICY IF EXISTS "Officers can update own announcements" ON officer_announcements;
CREATE POLICY "Officers can update own announcements" 
    ON officer_announcements FOR UPDATE 
    USING (placement_officer_id = auth.uid());

-- Policy: Officers can delete their own announcements
DROP POLICY IF EXISTS "Officers can delete own announcements" ON officer_announcements;
CREATE POLICY "Officers can delete own announcements" 
    ON officer_announcements FOR DELETE 
    USING (placement_officer_id = auth.uid());

-- Insert sample announcements for testing (optional - can be removed in production)
-- Uncomment the following lines if you want sample data

/*
INSERT INTO officer_announcements (
    placement_officer_id, 
    college_name, 
    title, 
    message, 
    priority, 
    status, 
    published_at
) VALUES 
(
    (SELECT id FROM placement_officers LIMIT 1), -- Gets first officer ID
    (SELECT college_name FROM placement_officers LIMIT 1), -- Gets first officer's college
    'Welcome to Placement Portal',
    'Welcome to the new placement officer portal! You can now manage announcements, track student performance, and generate comprehensive reports.',
    'high',
    'published',
    TIMEZONE('utc', NOW())
),
(
    (SELECT id FROM placement_officers LIMIT 1),
    (SELECT college_name FROM placement_officers LIMIT 1),
    'New Assessment Available',
    'A new AI/ML assessment is now available. Encourage your students to participate and improve their skills!',
    'normal',
    'published',
    TIMEZONE('utc', NOW()) - INTERVAL '1 day'
),
(
    (SELECT id FROM placement_officers LIMIT 1),
    (SELECT college_name FROM placement_officers LIMIT 1),
    'Placement Drive Upcoming',
    'Campus placement drive is scheduled for next month. Please ensure all students update their profiles and prepare adequately.',
    'urgent',
    'published',
    TIMEZONE('utc', NOW()) - INTERVAL '2 days'
);
*/

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Officer announcements table created successfully!';
    RAISE NOTICE 'Indexes, triggers, and RLS policies have been configured.';
    RAISE NOTICE 'Uncomment sample data section if you want to insert test announcements.';
END $$;
