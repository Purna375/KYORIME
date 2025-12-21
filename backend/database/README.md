# Database Setup Guide

## Supabase Database Setup

To set up the required database tables for the Kalki backend:

### 1. Access Supabase SQL Editor

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**

### 2. Run the Schema

Copy and paste the contents of `backend/database/schema.sql` into the SQL editor and click **Run**.

This will create:
- ✅ `users` table with proper foreign key to `auth.users`
- ✅ Row Level Security (RLS) policies
- ✅ Automatic `updated_at` timestamp trigger
- ✅ Proper permissions for authenticated users

### 3. Verify Setup

Run this query to verify the table was created:

```sql
SELECT * FROM public.users;
```

You should see an empty table with columns: `id`, `full_name`, `avatar_url`, `created_at`, `updated_at`.

### 4. Test the Backend Sync

Now when users sign in through the frontend, they will be automatically added to the `users` table via the `/api/auth/sync` endpoint.

## Troubleshooting

**Error: "relation public.users does not exist"**
- Make sure you ran the schema.sql script in the SQL editor
- Check that you're running it in the correct Supabase project

**Error: "permission denied for table users"**
- The schema includes RLS policies and grants - make sure the entire script ran successfully
- Check that service_role key is set correctly in backend/.env

**Error: "violates foreign key constraint"**
- This means the user ID doesn't exist in auth.users
- Ensure users are properly authenticated through Supabase Auth before syncing
