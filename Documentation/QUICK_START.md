# 🚀 Quick Start Guide - Job Readiness Assessment System

## Get Up and Running in 15 Minutes

### Prerequisites
- Node.js 18+ installed
- Supabase account (free tier works)
- Git repository cloned
- 15 minutes of your time

---

## Step 1: Database Setup (5 minutes)

### 1.1 Open Supabase SQL Editor
1. Go to your Supabase project
2. Click "SQL Editor" in the sidebar
3. Create a new query

### 1.2 Run Schema Files
Copy and paste each file content into SQL Editor and run:

**File 1**: `backend/database/job_readiness_schema.sql`
```bash
# Copy entire content and run
```
✅ Creates 8 tables and inserts 8 job roles

**File 2**: `backend/database/sample_questions.sql`
```bash
# Copy entire content and run
```
✅ Inserts 30 sample questions for Full Stack Developer

### 1.3 Verify
Run this query to check:
```sql
SELECT COUNT(*) FROM job_roles;           -- Should return 8
SELECT COUNT(*) FROM assessment_questions; -- Should return 30
```

---

## Step 2: Backend Setup (3 minutes)

### 2.1 Install Dependencies
```bash
cd backend
npm install
```

### 2.2 Create Environment File
Create `backend/.env`:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=https://kyorime-app.vercel.app

# Get these from Supabase Dashboard → Settings → API
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Generate a random string (32+ characters)
JWT_SECRET=your_random_secret_here_make_it_long_and_secure
```

### 2.3 Start Backend
```bash
npm start
# or
npm run dev
```

✅ Backend running at https://kyorime.vercel.app

**Quick Test**: Visit https://kyorime.vercel.app/health
- Should see: `{"success": true, "message": "Server is running"}`

---

## Step 3: Frontend Setup (3 minutes)

### 3.1 Install Dependencies
```bash
cd frontend1
npm install
```

### 3.2 Create Environment File
Create `frontend1/.env.local`:
```env
# Same values from Supabase Dashboard → Settings → API
NEXT_PUBLIC_API_URL=https://kyorime.vercel.app
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 3.3 Start Frontend
```bash
npm run dev
```

✅ Frontend running at https://kyorime-app.vercel.app

---

## Step 4: Test the System (4 minutes)

### 4.1 Create New User
1. Open https://kyorime-app.vercel.app
2. Click "Sign Up"
3. Enter email: `test@example.com`
4. Enter password: `Test123456!`
5. Enter name: `Test User`
6. Click Sign Up

### 4.2 Complete Onboarding

**Step 1: Profile Form**
- Full Name: `Test User`
- Email: `test@example.com`
- College: `Test University`
- Roll Number: `TEST001`
- Fill other optional fields
- Click "Continue"

**Step 2: Role Selection**
- Select "Full Stack Developer"
- Click "Continue to Assessment"

**Step 3: Assessment**
- You'll see 30 MCQ questions
- 30-minute timer starts
- Answer all 30 questions (any answers work for testing)
- Click "Submit Assessment"

**Results**
- See your job readiness score (0-1000)
- View breakdown by difficulty
- Auto-redirect to dashboard

### 4.3 Verify Dashboard
- Should show your actual score
- Not the mock score (745)
- Score matches what you saw in results

### 4.4 Test Existing User
1. Log out
2. Log in with same credentials
3. Should go directly to dashboard
4. Should see same score
5. No onboarding prompt

---

## ✅ Success Indicators

You've successfully implemented the system if:

- [x] New users see onboarding flow
- [x] Profile form saves data
- [x] Role selection works
- [x] Assessment loads 30 questions
- [x] Timer counts down (30:00)
- [x] Can answer all questions
- [x] Score is calculated (not 745)
- [x] Dashboard shows actual score
- [x] Existing users skip onboarding
- [x] Score persists across sessions

---

## 🐛 Quick Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is in use
lsof -i :5000

# Kill the process if needed
kill -9 <PID>

# Try different port in .env
PORT=5001
```

### Frontend won't start
```bash
# Clear .next folder
rm -rf .next

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Start again
npm run dev
```

### Onboarding not showing
1. Open browser DevTools (F12)
2. Go to Application → Local Storage
3. Check for `backend_token`
4. If missing, backend isn't connecting
5. Check Network tab for failed API calls

### Questions not loading
1. Verify questions exist:
```sql
SELECT COUNT(*) FROM assessment_questions WHERE role_id = 1;
-- Should return 30
```
2. Check browser console for errors
3. Check Network tab for 404 errors

### Score shows 745 (mock data)
1. Complete the assessment properly
2. Check `job_readiness_scores` table:
```sql
SELECT * FROM job_readiness_scores WHERE user_id = 'your-user-id';
```
3. Verify `is_current = true`
4. Refresh dashboard

---

## 📱 What You Should See

### Onboarding Page
```
┌─────────────────────────────────────────┐
│  Progress: ① Profile → ② Role → ③ Test │
│                                         │
│  Complete Your Profile                  │
│  ─────────────────────                  │
│  [Full Name Input Field]                │
│  [Email Input Field]                    │
│  [College Name Input Field]             │
│  [Roll Number Input Field]              │
│  ...                                    │
│              [Continue Button]          │
└─────────────────────────────────────────┘
```

### Role Selection
```
┌─────────────────────────────────────────┐
│  Select Your Target Role                │
│                                         │
│  ┌──────────┐  ┌──────────┐           │
│  │ Frontend │  │ Backend  │  ...      │
│  │ Dev      │  │ Dev      │           │
│  └──────────┘  └──────────┘           │
│                                         │
│  [Back] [Continue to Assessment]       │
└─────────────────────────────────────────┘
```

### Assessment
```
┌─────────────────────────────────────────┐
│  Question 1 of 30        ⏱️  29:45     │
│  Progress: ▓▓░░░░░░░░░░░░░░░░ 10%      │
│                                         │
│  [basic] [JavaScript]                   │
│  What does HTML stand for?              │
│                                         │
│  ⚪ Hyper Text Markup Language          │
│  ⚪ High Tech Modern Language           │
│  ⚪ Home Tool Markup Language           │
│  ⚪ Hyperlinks and Text Markup          │
│                                         │
│  [1][2][3]...[30]                      │
│  [Previous]              [Next]         │
└─────────────────────────────────────────┘
```

### Results
```
┌─────────────────────────────────────────┐
│  🏆 Assessment Complete!                │
│                                         │
│        ┌─────────┐                      │
│        │   756   │                      │
│        └─────────┘                      │
│       out of 1000                       │
│                                         │
│  Correct: 22/30  Time: 15:32  Acc: 73% │
│                                         │
│  Redirecting to dashboard...            │
└─────────────────────────────────────────┘
```

---

## 📚 Next Steps

After successful setup:

1. **Add More Questions**
   - Create questions for other roles
   - Follow pattern in `sample_questions.sql`

2. **Customize Scoring**
   - Modify weights in `assessmentController.js`
   - Adjust category calculations

3. **Add More Roles**
   - Insert into `job_roles` table
   - Create assessment questions

4. **Deploy to Production**
   - Follow `SETUP_CHECKLIST.md`
   - Update environment variables
   - Deploy backend and frontend

---

## 🎉 You're Done!

Your Job Readiness Assessment System is now live!

**Time Spent**: ~15 minutes
**Files Created**: 15+
**Lines of Code**: 3,000+
**Features**: Complete onboarding flow with actual scoring

### What's Working:
✅ User authentication
✅ Profile creation
✅ Role selection  
✅ 30-question assessment
✅ Real-time scoring
✅ Dashboard integration
✅ Data persistence

---

## 📞 Need Help?

Check these files:
- `JOB_READINESS_IMPLEMENTATION.md` - Full technical docs
- `SETUP_CHECKLIST.md` - Detailed setup guide
- `ARCHITECTURE.md` - System architecture
- `IMPLEMENTATION_SUMMARY.md` - Complete overview

**Happy Coding!** 🚀

---

**Last Updated**: December 22, 2025
