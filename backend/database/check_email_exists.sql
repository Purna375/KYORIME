-- Check if email exists in auth.users
SELECT 
    id,
    email,
    created_at,
    raw_user_meta_data->>'name' as name,
    raw_user_meta_data->>'role' as role
FROM auth.users 
WHERE email = 'purnachandragidithuri376@gmail.com';

-- Also check in user_profiles table
SELECT 
    id,
    full_name,
    email,
    college_name,
    created_at
FROM user_profiles 
WHERE email = 'purnachandragidithuri376@gmail.com';

-- Check total users count
SELECT COUNT(*) as total_users FROM auth.users;
