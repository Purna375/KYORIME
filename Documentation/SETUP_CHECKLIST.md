# Job Readiness System - Quick Setup Checklist

## Prerequisites
- [ ] Node.js and npm installed
- [ ] Supabase project created
- [ ] PostgreSQL database accessible
- [ ] Git repository cloned

## Database Setup

### 1. Run Schema Files (in order)
```bash
# Connect to your Supabase database
psql -h your-db-host -U postgres -d postgres

# Or use Supabase SQL Editor
```

- [ ] Execute `backend/database/schema.sql` (base schema)
- [ ] Execute `backend/database/job_readiness_schema.sql` (assessment schema)
- [ ] Execute `backend/database/sample_questions.sql` (sample questions)

### 2. Verify Tables Created
- [ ] user_profiles
- [ ] job_roles (should have 8 default roles)
- [ ] user_roles
- [ ] assessment_questions (should have 30 questions for role_id 1)
- [ ] user_assessments
- [ ] user_assessment_answers
- [ ] job_readiness_scores
- [ ] user_skills

## Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Configuration
Create/Update `backend/.env`:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=https://kyorime-app.vercel.app

# Supabase Configuration
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# JWT Secret (generate a random string)
JWT_SECRET=your_random_jwt_secret
```

- [ ] .env file created
- [ ] All Supabase credentials added
- [ ] JWT_SECRET generated and added

### 3. Start Backend Server
```bash
npm start
# or for development
npm run dev
```

- [ ] Server starts without errors
- [ ] Server running on https://kyorime.vercel.app
- [ ] Health check endpoint works: https://kyorime.vercel.app/health

## Frontend Setup

### 1. Install Dependencies
```bash
cd frontend1
npm install
```

### 2. Environment Configuration
Create/Update `frontend1/.env.local`:
```env
NEXT_PUBLIC_API_URL=https://kyorime.vercel.app
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

- [ ] .env.local file created
- [ ] API_URL pointing to backend
- [ ] Supabase credentials added

### 3. Start Frontend Server
```bash
npm run dev
```

- [ ] Next.js starts without errors
- [ ] Frontend running on https://kyorime-app.vercel.app
- [ ] No build errors in console

## Testing the Complete Flow

### 1. New User Registration
- [ ] Navigate to https://kyorime-app.vercel.app
- [ ] Click "Sign Up"
- [ ] Create a new account with email/password
- [ ] Verify email (if required by Supabase)
- [ ] Redirected to auth callback page

### 2. Onboarding Flow - Step 1: Profile
- [ ] Redirected to `/onboarding`
- [ ] See 3-step progress indicator
- [ ] Fill in profile form:
  - [ ] Full name
  - [ ] Email (auto-filled)
  - [ ] Phone (optional)
  - [ ] Date of birth (optional)
  - [ ] Gender (optional)
  - [ ] College name (required)
  - [ ] Roll number (required)
  - [ ] Degree
  - [ ] Branch
  - [ ] Graduation year
  - [ ] CGPA
- [ ] Click "Continue"
- [ ] Profile saved successfully

### 3. Onboarding Flow - Step 2: Role Selection
- [ ] See list of 8 available job roles
- [ ] Each role shows description and skills
- [ ] Select "Full Stack Developer" (or any role)
- [ ] Role card highlights when selected
- [ ] Click "Continue to Assessment"
- [ ] Role saved successfully

### 4. Onboarding Flow - Step 3: Assessment
- [ ] Assessment page loads
- [ ] See 30-minute timer counting down
- [ ] See question 1 of 30
- [ ] Question shows:
  - [ ] Difficulty level badge (basic/intermediate/advanced)
  - [ ] Skill tested badge
  - [ ] Question text
  - [ ] 4 multiple choice options
- [ ] Select an answer
- [ ] Answer highlights when selected
- [ ] Click "Next" to go to next question
- [ ] Progress bar updates
- [ ] Question indicator shows answered questions
- [ ] Can navigate to any question using question numbers
- [ ] Answer all 30 questions
- [ ] Click "Submit Assessment"
- [ ] See results screen with:
  - [ ] Overall score (0-1000)
  - [ ] Correct answers count
  - [ ] Time taken
  - [ ] Accuracy percentage
- [ ] Auto-redirect to dashboard after 3 seconds

### 5. Dashboard with Actual Score
- [ ] Redirected to `/dashboard`
- [ ] Job readiness score card shows actual score (not mock)
- [ ] Score matches the assessment result
- [ ] Category scores displayed:
  - [ ] Coding
  - [ ] Aptitude
  - [ ] Interview
  - [ ] Resume
  - [ ] Projects
- [ ] All other dashboard features work

### 6. Existing User Flow
- [ ] Log out
- [ ] Log in again with same credentials
- [ ] Redirected directly to dashboard (skip onboarding)
- [ ] Same job readiness score displayed
- [ ] No prompt to complete assessment again

## API Endpoints Testing

### Profile APIs
- [ ] `GET /api/profile/profile` - Returns user profile
- [ ] `POST /api/profile/profile` - Creates/updates profile
- [ ] `GET /api/profile/onboarding/status` - Returns onboarding status
- [ ] `POST /api/profile/onboarding/complete` - Marks onboarding complete
- [ ] `GET /api/profile/roles` - Returns all job roles
- [ ] `GET /api/profile/user-roles` - Returns user's selected roles
- [ ] `POST /api/profile/select-role` - Selects a role

### Assessment APIs
- [ ] `GET /api/assessment/questions/1` - Returns 30 questions
- [ ] `POST /api/assessment/start` - Creates assessment record
- [ ] `POST /api/assessment/submit` - Submits answers and calculates score
- [ ] `GET /api/assessment/score` - Returns job readiness score
- [ ] `GET /api/assessment/history` - Returns assessment history

## Database Verification

### After Onboarding
- [ ] Check `user_profiles` table - new row exists
- [ ] Check `user_roles` table - selected role exists
- [ ] Check `user_assessments` table - completed assessment exists
- [ ] Check `user_assessment_answers` table - 30 answers exist
- [ ] Check `job_readiness_scores` table - score calculated and saved
- [ ] `is_current` flag is true for latest score

### College Info Locking
- [ ] Try to edit profile again
- [ ] College name field should be disabled
- [ ] Roll number field should be disabled
- [ ] Other fields should be editable

## Troubleshooting

### Common Issues

#### Backend won't start
- [ ] Check if port 5000 is already in use
- [ ] Verify .env file exists and has correct values
- [ ] Check database connection credentials
- [ ] Run `npm install` again

#### Frontend won't start
- [ ] Check if port 3000 is already in use
- [ ] Verify .env.local file exists
- [ ] Clear `.next` folder and rebuild
- [ ] Run `npm install` again

#### Onboarding not triggered
- [ ] Check browser console for errors
- [ ] Verify `backend_token` exists in localStorage
- [ ] Check network tab for API call failures
- [ ] Verify backend is running

#### Assessment not loading
- [ ] Verify sample questions are in database
- [ ] Check role_id in API call
- [ ] Verify backend API is accessible
- [ ] Check browser console for errors

#### Score not displaying
- [ ] Check `job_readiness_scores` table in database
- [ ] Verify `is_current` flag is true
- [ ] Check API response in network tab
- [ ] Verify user_id matches

## Additional Setup (Optional)

### Add More Questions
- [ ] Create questions for other roles (Frontend, Backend, etc.)
- [ ] Follow the pattern in `sample_questions.sql`
- [ ] Ensure 30 questions per role (10 basic, 10 intermediate, 10 advanced)

### Customize Scoring
- [ ] Modify scoring weights in `assessmentController.js`
- [ ] Update `calculateJobReadinessScore` function
- [ ] Adjust category score calculations

### Add More Roles
- [ ] Insert new roles in `job_roles` table
- [ ] Add required_skills JSON
- [ ] Create corresponding assessment questions

## Production Deployment

### Backend
- [ ] Set NODE_ENV=production
- [ ] Use production database URL
- [ ] Set up proper logging
- [ ] Configure CORS for production domain
- [ ] Set secure JWT_SECRET

### Frontend
- [ ] Update NEXT_PUBLIC_API_URL to production backend
- [ ] Build production bundle: `npm run build`
- [ ] Deploy to hosting platform (Vercel, Netlify, etc.)

### Database
- [ ] Backup database before running migrations
- [ ] Run schema files on production database
- [ ] Verify all tables and data
- [ ] Set up automated backups

## Support Checklist

If something isn't working:
1. [ ] Check browser console for errors
2. [ ] Check backend server logs
3. [ ] Verify database connection
4. [ ] Test API endpoints with Postman/curl
5. [ ] Check network tab in browser DevTools
6. [ ] Verify authentication tokens
7. [ ] Review JOB_READINESS_IMPLEMENTATION.md

## Success Criteria

✅ System is ready when:
- New users complete onboarding smoothly
- Assessment loads and submits successfully
- Actual job readiness score is calculated and displayed
- Existing users see their saved scores
- All API endpoints respond correctly
- Database tables contain correct data
- No console errors during the flow

---

**Last Updated**: December 22, 2025
**Status**: ✅ Implementation Complete
