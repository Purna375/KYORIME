-- ===================================================================
-- CLEANUP ORPHANED AUTH USERS
-- Find and remove auth.users that don't have corresponding profiles
-- ===================================================================

-- Step 1: Find orphaned auth users (in auth.users but not in user_profiles)
SELECT 
    au.id,
    au.email,
    au.created_at,
    au.raw_user_meta_data->>'role' as role,
    au.raw_user_meta_data->>'name' as name,
    'Orphaned - No profile found' as status
FROM auth.users au
LEFT JOIN user_profiles up ON au.id = up.id
WHERE up.id IS NULL;

-- Step 2: Find the specific problematic email
SELECT 
    id,
    email,
    created_at,
    raw_user_meta_data
FROM auth.users 
WHERE email = 'purnachandragidithuri376@gmail.com';

-- Step 3: DELETE orphaned auth users (CAUTION: This removes them permanently)
-- Uncomment the line below to execute the cleanup:

-- DELETE FROM auth.users 
-- WHERE email = 'purnachandragidithuri376@gmail.com';

-- Or delete ALL orphaned auth records (more aggressive):
-- DELETE FROM auth.users 
-- WHERE id IN (
--     SELECT au.id
--     FROM auth.users au
--     LEFT JOIN user_profiles up ON au.id = up.id
--     WHERE up.id IS NULL
-- );

-- Step 4: Verify cleanup
-- Run this after deletion to confirm:
-- SELECT COUNT(*) as remaining_orphaned_users
-- FROM auth.users au
-- LEFT JOIN user_profiles up ON au.id = up.id
-- WHERE up.id IS NULL;
