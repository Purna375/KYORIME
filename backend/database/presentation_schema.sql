-- AI Presentation Builder Database Schema

-- Presentations Table
CREATE TABLE IF NOT EXISTS presentations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  theme VARCHAR(50) DEFAULT 'professional', -- professional, creative, minimal
  color_scheme JSONB, -- {primary, secondary, background, text, accent}
  slide_count INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT false,
  share_token VARCHAR(64) UNIQUE,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Slides Table (all content stored as JSON)
CREATE TABLE IF NOT EXISTS slides (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  presentation_id UUID NOT NULL REFERENCES presentations(id) ON DELETE CASCADE,
  slide_number INTEGER NOT NULL,
  slide_type VARCHAR(50) NOT NULL, -- title, content, image, two-column, quote, comparison, section, timeline, thank-you
  content JSONB NOT NULL, -- All slide content as JSON
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_presentations_user_id ON presentations(user_id);
CREATE INDEX IF NOT EXISTS idx_presentations_share_token ON presentations(share_token);
CREATE INDEX IF NOT EXISTS idx_slides_presentation_id ON slides(presentation_id);
CREATE INDEX IF NOT EXISTS idx_slides_slide_number ON slides(presentation_id, slide_number);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_presentations_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for presentations
DROP TRIGGER IF EXISTS update_presentations_updated_at_trigger ON presentations;
CREATE TRIGGER update_presentations_updated_at_trigger
    BEFORE UPDATE ON presentations
    FOR EACH ROW
    EXECUTE FUNCTION update_presentations_updated_at();

-- Trigger for slides
DROP TRIGGER IF EXISTS update_slides_updated_at_trigger ON slides;
CREATE TRIGGER update_slides_updated_at_trigger
    BEFORE UPDATE ON slides
    FOR EACH ROW
    EXECUTE FUNCTION update_presentations_updated_at();

-- Comments for documentation
COMMENT ON TABLE presentations IS 'Stores presentation metadata and settings';
COMMENT ON TABLE slides IS 'Stores individual slides with all content as JSON';
COMMENT ON COLUMN slides.content IS 'JSON structure varies by slide_type. Examples:
  - title: {title, subtitle, notes}
  - content: {title, bullets[], content, notes, imagePrompt}
  - image: {title, content, imageUrl, imagePrompt, notes}
  - two-column: {title, leftContent, rightContent, leftBullets[], rightBullets[], notes}
  - quote: {quote, author, role, notes}
  - comparison: {title, leftTitle, rightTitle, leftItems[], rightItems[], notes}
  - section: {title, subtitle}
  - timeline: {title, events: [{date, title, description}], notes}
  - thank-you: {title, message, contact: {email, linkedin, twitter}}';
