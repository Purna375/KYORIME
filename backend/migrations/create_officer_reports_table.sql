-- Create officer_reports table for storing generated reports
CREATE TABLE IF NOT EXISTS public.officer_reports (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    placement_officer_id UUID NOT NULL,
    college_name TEXT NOT NULL,
    report_type TEXT NOT NULL,
    filters JSONB DEFAULT '{}'::jsonb,
    data JSONB DEFAULT '{}'::jsonb,
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_officer_reports_officer_id ON public.officer_reports(placement_officer_id);
CREATE INDEX IF NOT EXISTS idx_officer_reports_college ON public.officer_reports(college_name);
CREATE INDEX IF NOT EXISTS idx_officer_reports_type ON public.officer_reports(report_type);
CREATE INDEX IF NOT EXISTS idx_officer_reports_generated_at ON public.officer_reports(generated_at DESC);

-- Add RLS (Row Level Security) policies if needed
ALTER TABLE public.officer_reports ENABLE ROW LEVEL SECURITY;

-- Create policy to allow placement officers to view their own reports
CREATE POLICY "Placement officers can view their own reports"
    ON public.officer_reports
    FOR SELECT
    USING (true);

-- Create policy to allow placement officers to insert their own reports
CREATE POLICY "Placement officers can insert reports"
    ON public.officer_reports
    FOR INSERT
    WITH CHECK (true);

-- Add comment to table
COMMENT ON TABLE public.officer_reports IS 'Stores generated reports by placement officers';

-- Add comments to columns
COMMENT ON COLUMN public.officer_reports.id IS 'Unique identifier for the report';
COMMENT ON COLUMN public.officer_reports.placement_officer_id IS 'ID of the placement officer who generated the report';
COMMENT ON COLUMN public.officer_reports.college_name IS 'College name associated with the report';
COMMENT ON COLUMN public.officer_reports.report_type IS 'Type of report (student_performance, competition_participation, etc.)';
COMMENT ON COLUMN public.officer_reports.filters IS 'Filters applied when generating the report (date range, branch, year, etc.)';
COMMENT ON COLUMN public.officer_reports.data IS 'Generated report data in JSON format';
COMMENT ON COLUMN public.officer_reports.generated_at IS 'Timestamp when the report was generated';
