# Setup Reports Table

The Reports feature requires the `officer_reports` table in your Supabase database.

## Quick Setup (2 minutes)

### Step 1: Open Supabase SQL Editor
1. Go to your Supabase project dashboard: https://supabase.com/dashboard
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**

### Step 2: Run the Migration
1. Open the file: `backend/migrations/create_officer_reports_table.sql`
2. Copy ALL the SQL code from that file
3. Paste it into the Supabase SQL Editor
4. Click **Run** (or press Ctrl+Enter)

### Step 3: Verify
You should see:
```
Success. No rows returned
```

### Step 4: Restart Backend Server
```bash
cd backend
npm start
```

## What This Does

The migration creates:
- ✅ `officer_reports` table with all required columns
- ✅ Indexes for faster queries
- ✅ Row Level Security (RLS) policies
- ✅ Proper column comments

## Table Structure

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Unique report ID |
| placement_officer_id | UUID | Officer who generated it |
| college_name | TEXT | College name |
| report_type | TEXT | Type (student_performance, etc.) |
| filters | JSONB | Applied filters |
| data | JSONB | Report data |
| generated_at | TIMESTAMP | When generated |

## Report Types Available

1. **Student Performance** - Performance metrics and analytics
2. **Competition Participation** - Competition records
3. **Skill Assessment** - Skill proficiency breakdown
4. **Placement Readiness** - Readiness scores ranking
5. **Branch Comparison** - Department-wise comparison
6. **Custom Report** - Customizable reports

## Troubleshooting

**Error: "table 'public.officer_reports' does not exist"**
- Run the migration SQL script in Supabase

**Error: "permission denied"**
- Make sure you're using the correct Supabase credentials
- Check RLS policies are properly set

**Reports page shows empty state**
- This is normal if you haven't generated any reports yet
- Click a report type, configure filters, and click "Generate Report"

## Done! ✅

Once the table is created:
1. Refresh the Reports page
2. The error will disappear
3. You can now generate and view reports!

---

**Need Help?** Check backend logs for detailed error messages.
