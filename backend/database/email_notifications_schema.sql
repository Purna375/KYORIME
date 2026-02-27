-- Add email notification tracking fields to competitions table
ALTER TABLE competitions
ADD COLUMN IF NOT EXISTS reminder_24h_sent BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS reminder_1h_sent BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS live_notification_sent BOOLEAN DEFAULT FALSE;

-- Update existing competitions to false for these fields
UPDATE competitions
SET 
    reminder_24h_sent = FALSE,
    reminder_1h_sent = FALSE,
    live_notification_sent = FALSE
WHERE 
    reminder_24h_sent IS NULL OR
    reminder_1h_sent IS NULL OR
    live_notification_sent IS NULL;

-- Add comment
COMMENT ON COLUMN competitions.reminder_24h_sent IS 'Tracks if 24-hour reminder email was sent';
COMMENT ON COLUMN competitions.reminder_1h_sent IS 'Tracks if 1-hour reminder email was sent';
COMMENT ON COLUMN competitions.live_notification_sent IS 'Tracks if live start notification was sent';
