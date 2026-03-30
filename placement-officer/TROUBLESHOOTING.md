# Placement Officer Portal - Troubleshooting Guide

## Issue: Dashboard Showing Zero Data

If your placement officer dashboard is showing all zeros (0 students, 0 readiness, 0 active students, 0 competitions), follow these steps:

### Step 1: Check Backend Server

**Ensure the backend server is running:**

```bash
cd backend
npm start
```

The server should be running on `https://kyorime.vercel.app`

**Test backend health:**
Open your browser console (F12) and run:
```javascript
fetch('https://kyorime.vercel.app/health').then(r => r.json()).then(console.log)
```

You should see: `{ status: "OK", message: "Server is running" }`

### Step 2: Verify Login Credentials

1. Make sure you're logged in to the TPO portal
2. Open browser console (F12) and check for:
   - `officerToken` in localStorage
   - `officerUser` in localStorage

**To check in console:**
```javascript
console.log('Token:', localStorage.getItem('officerToken'));
console.log('User:', localStorage.getItem('officerUser'));
```

### Step 3: Check College Name Match

The placement officer can only see students from their college. The college name must match exactly.

**Check your officer's college:**
```javascript
JSON.parse(localStorage.getItem('officerUser'))?.college
```

**Verify students exist for this college:**
In the backend, check if any students have registered with this college name:

```sql
-- In Supabase SQL Editor:
SELECT college_name, COUNT(*) as student_count
FROM user_profiles
GROUP BY college_name;
```

### Step 4: Check API Endpoint

**Test the dashboard stats endpoint directly:**

1. Copy your token from localStorage
2. Use this curl command (replace YOUR_TOKEN):

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" https://kyorime.vercel.app/api/placement-officer/dashboard/stats
```

You should see a JSON response with totalStudents, activeStudents, avgReadiness, etc.

### Step 5: Check Browser Console Logs

Open the browser console (F12) when on the dashboard page. Look for:

```
=== TPO Dashboard Debug Info ===
Debug: { apiUrl, hasToken, hasUser, user }
Backend Health: ✓ Connected or ✗ Not responding
[API] GET /api/placement-officer/dashboard/stats
[API] Success: /api/placement-officer/dashboard/stats
```

### Common Issues & Solutions

#### 1. "Cannot connect to server"
- **Cause:** Backend server is not running
- **Solution:** Start the backend server with `npm start` in the backend directory

#### 2. "Unauthorized" error
- **Cause:** Token is invalid or expired
- **Solution:** Logout and login again

#### 3. All zeros but no error
- **Cause:** No students registered from your college
- **Solution:** 
  - Have students sign up on the student portal
  - Students must select your exact college name during registration
  - Check college name spelling matches

#### 4. Network errors in console
- **Cause:** CORS issues or wrong API URL
- **Solution:** Check `.env.local` file has correct API URL:
  ```
  NEXT_PUBLIC_API_URL=https://kyorime.vercel.app
  ```

### Manual Data Check

To manually verify data exists, run these SQL queries in Supabase SQL Editor:

```sql
-- 1. Check placement officers
SELECT * FROM placement_officers WHERE status = 'active';

-- 2. Check students from specific college (replace SITAM with your college)
SELECT * FROM user_profiles WHERE college_name = 'SITAM';

-- 3. Check student analytics
SELECT * FROM student_performance_analytics WHERE college_name = 'SITAM';

-- 4. Check competition submissions
SELECT cs.*, up.college_name 
FROM competition_submissions cs
JOIN user_profiles up ON cs.user_id = up.id
WHERE up.college_name = 'SITAM';
```

### Quick Debug Script

Run this in the browser console on the dashboard page:

```javascript
// Quick debug
(async () => {
  const debug = {
    hasToken: !!localStorage.getItem('officerToken'),
    hasUser: !!localStorage.getItem('officerUser'),
    user: JSON.parse(localStorage.getItem('officerUser') || '{}'),
    apiUrl: 'https://kyorime.vercel.app'
  };
  
  console.table(debug);
  
  try {
    const response = await fetch('https://kyorime.vercel.app/api/placement-officer/dashboard/stats', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('officerToken')}`,
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('API Response:', data);
  } catch (error) {
    console.error('API Error:', error);
  }
})();
```

### Still Having Issues?

If you're still seeing zeros after following all steps:

1. Check that placement officer was created by admin with correct college name
2. Verify at least one student has completed registration and assessment
3. Check backend logs for any errors: `cd backend && npm start` (look for error messages)
4. Verify database tables have data (use Supabase SQL Editor)

### Need Help?

- Check backend console logs for errors
- Check browser console (F12) for client-side errors
- Verify all environment variables are set correctly
- Ensure PostgreSQL/Supabase connection is working
