# Learning Platform - Setup & Integration Guide

## 🚀 Quick Start

The learning platform is now fully integrated with frontend-to-backend connectivity. Follow these steps to get everything running.

---

## 📋 Prerequisites

1. **Node.js** (v18 or higher)
2. **Supabase Account** (for database)
3. **Hugging Face API Key** (for AI course generation)

---

## 🗄️ Database Setup

### 1. Run the SQL Schema

Execute the following schema file in your Supabase SQL Editor:

```bash
backend/database/courses_schema.sql
```

This will create:
- `courses` table
- `chapters` table
- `enrollments` table
- `course_views` table (analytics)
- Row Level Security (RLS) policies
- Helper functions for statistics

### 2. Verify Tables Created

In Supabase dashboard, check that all 4 tables are created under **Database > Tables**.

---

## ⚙️ Backend Configuration

### 1. Environment Variables

Ensure your `backend/.env` file has these variables:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Hugging Face API Key (for AI course generation)
HUGGINGFACE_API_KEY=your_huggingface_api_key

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=24h

# Frontend URL (CORS)
FRONTEND_URL=https://kyorime-app.vercel.app
```

### 2. Get Hugging Face API Key

1. Go to [Hugging Face](https://huggingface.co/)
2. Sign up/Login
3. Go to Settings > Access Tokens
4. Create new token with "Read" permission
5. Copy and paste into `.env`

### 3. Start Backend Server

```bash
cd backend
npm install
npm run dev
```

Backend should be running on `https://kyorime.vercel.app`

---

## 🎨 Frontend Configuration

### 1. Environment Variables

Ensure your `frontend1/.env.local` file has:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Backend API
NEXT_PUBLIC_API_URL=https://kyorime.vercel.app/api
```

### 2. Start Frontend

```bash
cd frontend1
npm install
npm run dev
```

Frontend should be running on `https://kyorime-app.vercel.app`

---

## 🔗 API Endpoints

### Courses

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/courses/generate` | Create course with AI-generated content |
| GET | `/api/courses` | Get all courses (filterable by userId, status, category) |
| GET | `/api/courses/:id` | Get single course with chapters |
| PUT | `/api/courses/:id` | Update course |
| DELETE | `/api/courses/:id` | Delete course |

### Enrollments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/courses/enrolled/user?userId=xxx` | Get user's enrolled courses |
| POST | `/api/courses/enroll` | Enroll in a course |
| PUT | `/api/courses/enrollment/:id/progress` | Update learning progress |

---

## 📱 How to Use

### 1. Navigate to Learning Dashboard

```
https://kyorime-app.vercel.app/dashboard/learning
```

### 2. Create a Course

1. Click **"Create New Course"** button
2. Fill in the form:
   - **Course Name**: Required (e.g., "Full Stack Web Development")
   - **Description**: Optional
   - **Number of Chapters**: 1-20 (default: 5)
   - **Include Video**: Toggle on/off for YouTube video recommendations
   - **Difficulty Level**: beginner, intermediate, advanced, expert
   - **Category**: Optional (Programming, Web Development, etc.)
3. Click **"Generate Course"**
4. Wait 5-15 seconds for AI to generate course structure

### 3. View Your Courses

- **My Courses Tab**: Shows courses you created
- **My Learning Tab**: Shows courses you enrolled in
- **Explore Tab**: Shows all published courses from other users

### 4. Course Features

- **Grid/List View**: Toggle between card and list layouts
- **Search**: Filter courses by name
- **Delete**: Remove courses you created
- **Progress Tracking**: See completion percentage on enrolled courses

---

## 🤖 AI Course Generation

When you create a course, the AI (Qwen model) generates:

1. **Course Description**: Enhanced version based on your input
2. **Chapters**: Number of chapters you specified
3. **For Each Chapter**:
   - Chapter name
   - Estimated duration (e.g., "30 minutes", "1 hour")
   - 3-5 relevant topics
   - Detailed content description (2-3 paragraphs)
   - YouTube search query (if includeVideo is enabled)

### Example Generated Course Structure

```json
{
  "courseName": "Full Stack Web Development",
  "courseDescription": "Learn modern web development...",
  "chapters": [
    {
      "chapterNumber": 1,
      "chapterName": "Introduction to Web Development",
      "duration": "45 minutes",
      "topics": ["HTML Basics", "CSS Fundamentals", "JavaScript Introduction"],
      "content": "In this chapter, you'll learn...",
      "videoSearchQuery": "web development introduction tutorial"
    }
  ]
}
```

---

## 🔍 Testing the Integration

### Test 1: Create Course

```bash
# Backend should be running on port 5000
# Frontend should be running on port 3000

# Open browser console (F12)
# Navigate to: https://kyorime-app.vercel.app/dashboard/learning
# Click "Create New Course"
# Fill form and submit
# Check browser Network tab for:
#   - Request to: https://kyorime.vercel.app/api/courses/generate
#   - Status: 201 Created
#   - Response: { success: true, data: {...} }
```

### Test 2: Fetch Courses

```bash
# Open browser console
# Navigate to "My Courses" tab
# Check Network tab for:
#   - Request to: https://kyorime.vercel.app/api/courses?userId=xxx
#   - Status: 200 OK
#   - Response: { success: true, data: [...] }
```

### Test 3: Delete Course

```bash
# Click trash icon on a course
# Confirm deletion
# Check Network tab for:
#   - Request to: https://kyorime.vercel.app/api/courses/:id
#   - Method: DELETE
#   - Status: 200 OK
```

---

## 🐛 Troubleshooting

### Issue: "Failed to fetch courses"

**Solution:**
1. Check backend is running: `https://kyorime.vercel.app/health`
2. Verify `NEXT_PUBLIC_API_URL` in frontend `.env.local`
3. Check browser console for CORS errors
4. Ensure `FRONTEND_URL` in backend `.env` matches frontend URL

### Issue: "Course creation hangs"

**Solution:**
1. Check `HUGGINGFACE_API_KEY` is valid in backend `.env`
2. Check backend logs for API errors
3. Try reducing `numberOfChapters` (AI takes longer for more chapters)

### Issue: "Supabase errors"

**Solution:**
1. Verify Supabase credentials in both `.env` files
2. Run `courses_schema.sql` in Supabase SQL Editor
3. Check RLS policies are enabled
4. Verify Service Role Key (not Anon Key) is used in backend

### Issue: "Authentication errors"

**Solution:**
1. Sign in to the application first
2. Check AuthContext is providing `user.id`
3. Verify JWT token in backend logs
4. Clear browser localStorage and sign in again

---

## 📊 Database Schema Overview

```
┌─────────────┐
│   courses   │
├─────────────┤
│ id          │ (UUID, PK)
│ user_id     │ (UUID, FK -> auth.users)
│ name        │ (TEXT)
│ description │ (TEXT)
│ status      │ (draft/published/archived)
│ ...         │
└─────────────┘
       │
       │ 1:N
       ▼
┌─────────────┐
│  chapters   │
├─────────────┤
│ id          │ (UUID, PK)
│ course_id   │ (UUID, FK -> courses)
│ chapter_num │ (INTEGER)
│ name        │ (TEXT)
│ topics      │ (TEXT[])
│ ...         │
└─────────────┘

┌──────────────┐
│ enrollments  │
├──────────────┤
│ id           │ (UUID, PK)
│ user_id      │ (UUID, FK -> auth.users)
│ course_id    │ (UUID, FK -> courses)
│ progress     │ (INTEGER, 0-100)
│ ...          │
└──────────────┘
```

---

## 🎯 Next Steps

1. **Course Detail Page**: Create `/dashboard/learning/[id]/page.jsx` to view course content
2. **Enrollment System**: Add "Enroll" button in Explore tab
3. **Progress Tracking**: Update progress as user completes chapters
4. **Video Integration**: Embed YouTube videos in chapter view
5. **Search & Filters**: Add category filters in Explore tab
6. **Course Publishing**: Add "Publish" button to make courses public

---

## 📝 File Structure

```
KALKI/
├── backend/
│   ├── database/
│   │   └── courses_schema.sql          ✅ Created
│   ├── src/
│   │   ├── controllers/
│   │   │   └── courseController.js     ✅ Created
│   │   ├── routes/
│   │   │   └── courseRoutes.js         ✅ Created
│   │   └── server.js                   ✅ Updated
│   └── .env                            ⚠️ Configure
│
└── frontend1/
    ├── app/
    │   └── dashboard/
    │       └── learning/
    │           ├── page.jsx             ✅ Updated (uses backend API)
    │           └── api/                 ❌ Delete (not needed)
    │               ├── route.js
    │               ├── [id]/route.js
    │               └── enrolled/route.js
    └── .env.local                       ⚠️ Configure
```

---

## ✅ Integration Checklist

- [x] Database schema created
- [x] Backend controller implemented
- [x] Backend routes configured
- [x] Server.js updated with course routes
- [x] Frontend API calls updated to use backend
- [x] AI course generation integrated
- [x] Loading states added
- [x] Error handling implemented
- [ ] Environment variables configured
- [ ] Backend server running
- [ ] Frontend server running
- [ ] Test course creation
- [ ] Test course listing
- [ ] Test course deletion

---

## 🎉 Success!

If everything is working:
1. You can create courses with AI-generated content
2. Courses appear in "My Courses" tab
3. Search and filters work
4. Delete functionality works
5. No console errors

Enjoy your fully integrated learning platform! 🚀
