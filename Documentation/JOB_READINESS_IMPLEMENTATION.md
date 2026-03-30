# Job Readiness Assessment System - Complete Implementation Guide

## Overview
This document details the complete implementation of the Job Readiness Assessment System for the KALKI platform. The system evaluates new users through a comprehensive onboarding process including profile creation, role selection, and a 30-question MCQ assessment to calculate their actual job readiness score.

## Features Implemented

### 1. **Database Schema** (`backend/database/job_readiness_schema.sql`)
Complete database structure including:
- **user_profiles**: Extended user information with college details (locked after first entry)
- **job_roles**: Available job positions with required skills
- **user_roles**: User's selected target roles
- **assessment_questions**: Question bank (30 questions per role: 10 basic, 10 intermediate, 10 advanced)
- **user_assessments**: Assessment attempts and results
- **user_assessment_answers**: Individual question responses
- **job_readiness_scores**: Calculated scores (0-1000 scale)
- **user_skills**: Individual skill tracking

### 2. **Backend APIs**

#### Profile Controller (`backend/src/controllers/profileController.js`)
- `GET /api/profile/profile` - Get user profile
- `POST /api/profile/profile` - Create/update profile
- `GET /api/profile/onboarding/status` - Check onboarding completion
- `POST /api/profile/onboarding/complete` - Mark onboarding complete
- `GET /api/profile/roles` - Get available job roles
- `GET /api/profile/user-roles` - Get user's selected roles
- `POST /api/profile/select-role` - Select a job role

#### Assessment Controller (`backend/src/controllers/assessmentController.js`)
- `GET /api/assessment/questions/:roleId` - Get 30 questions for a role
- `POST /api/assessment/start` - Start new assessment
- `POST /api/assessment/submit` - Submit assessment answers
- `GET /api/assessment/score` - Get user's job readiness score
- `GET /api/assessment/history` - Get assessment history

### 3. **Frontend Components**

#### Onboarding Flow (`frontend1/components/Onboarding/`)
- **OnboardingFlow.jsx**: Multi-step wizard with progress tracking
- **ProfileForm.jsx**: Comprehensive profile form
  - Personal info (editable)
  - College info (locked after first save)
  - Form validation
- **RoleSelection.jsx**: Visual role selector with descriptions
- **Assessment.jsx**: Complete assessment interface
  - 30 MCQ questions
  - Timer (30 minutes)
  - Progress tracking
  - Question navigation
  - Real-time answer saving
  - Results display

### 4. **Routing & Flow**

#### Authentication Flow
```
Sign In/Sign Up
    ↓
Auth Callback (checks onboarding status)
    ↓
├─ New User → /onboarding
│   ├─ Step 1: Profile Form
│   ├─ Step 2: Role Selection
│   ├─ Step 3: Assessment (30 MCQs)
│   └─ → /dashboard (with actual score)
│
└─ Existing User → /dashboard (shows saved score)
```

#### Dashboard Protection
- Dashboard layout checks onboarding status
- Redirects incomplete users to onboarding
- Fetches and displays actual job readiness score

### 5. **Job Readiness Score Calculation**

#### Scoring Algorithm
```
Overall Score (0-1000 scale):
- Basic Questions: 30% weight (10 questions)
- Intermediate Questions: 40% weight (10 questions)
- Advanced Questions: 30% weight (10 questions)

Category Scores:
- Coding Score: 85% of overall
- Aptitude Score: Based on basic questions
- Interview Score: Based on intermediate questions
- Resume Score: Separate evaluation (future)
- Project Score: Separate evaluation (future)
```

#### Score Breakdown
```javascript
overallScore = (basicScore * 0.3 + intermediateScore * 0.4 + advancedScore * 0.3) * 10
codingScore = overallScore * 0.85
aptitudeScore = basicScore * 7.5
interviewScore = intermediateScore * 7
```

## Installation & Setup

### 1. Database Setup

```bash
# Run the schema files in order
psql -U your_user -d your_database -f backend/database/schema.sql
psql -U your_user -d your_database -f backend/database/job_readiness_schema.sql
psql -U your_user -d your_database -f backend/database/sample_questions.sql
```

### 2. Backend Setup

```bash
cd backend
npm install

# Update your .env file with Supabase credentials
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Start the server
npm start
```

### 3. Frontend Setup

```bash
cd frontend1
npm install

# Update your .env.local
NEXT_PUBLIC_API_URL=https://kyorime.vercel.app
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# Start the development server
npm run dev
```

## Usage Flow

### For New Users

1. **Sign Up/Sign In**
   - User authenticates via Supabase
   - System checks onboarding status

2. **Profile Completion**
   - Fill personal information
   - Enter college details (locked after submission)
   - Submit profile

3. **Role Selection**
   - Choose from 8 available roles:
     - Full Stack Developer
     - Frontend Developer
     - Backend Developer
     - Data Scientist
     - DevOps Engineer
     - Mobile Developer
     - QA Engineer
     - UI/UX Designer

4. **Assessment**
   - Answer 30 MCQ questions
   - 30-minute time limit
   - Navigate between questions
   - Submit when complete

5. **Results**
   - View job readiness score (0-1000)
   - See category breakdowns
   - Get personalized recommendations
   - Redirect to dashboard

### For Existing Users

1. **Sign In**
   - Direct redirect to dashboard
   - View saved job readiness score
   - Access all platform features

## API Endpoints Reference

### Profile Management
```
GET    /api/profile/profile                 - Get user profile
POST   /api/profile/profile                 - Create/update profile
GET    /api/profile/onboarding/status       - Check onboarding status
POST   /api/profile/onboarding/complete     - Complete onboarding
GET    /api/profile/roles                   - List all job roles
GET    /api/profile/user-roles              - Get user's roles
POST   /api/profile/select-role             - Select a role
```

### Assessment
```
GET    /api/assessment/questions/:roleId    - Get questions for role
POST   /api/assessment/start                - Start assessment
POST   /api/assessment/submit               - Submit answers
GET    /api/assessment/score                - Get current score
GET    /api/assessment/score/:roleId        - Get score for specific role
GET    /api/assessment/history              - Get assessment history
```

## Data Models

### User Profile
```javascript
{
  id: UUID,
  full_name: string,
  email: string,
  phone: string,
  college_name: string,        // Locked after first save
  roll_number: string,          // Locked after first save
  graduation_year: number,
  degree: string,
  branch: string,
  cgpa: number,
  profile_completed: boolean,
  onboarding_completed: boolean
}
```

### Assessment Question
```javascript
{
  id: number,
  role_id: number,
  question_text: string,
  difficulty_level: 'basic' | 'intermediate' | 'advanced',
  options: [{text: string, is_correct: boolean}],
  correct_answer: string,
  skill_tested: string,
  points: number
}
```

### Job Readiness Score
```javascript
{
  id: number,
  user_id: UUID,
  role_id: number,
  overall_score: number,        // 0-1000
  overall_percentage: number,
  coding_score: number,
  aptitude_score: number,
  interview_score: number,
  resume_score: number,
  project_score: number,
  skill_gaps: string[],
  strengths: string[],
  recommendations: object[]
}
```

## Key Features

### Security
- Row Level Security (RLS) on all tables
- JWT-based authentication
- Profile data locked after initial entry
- API rate limiting

### User Experience
- Smooth multi-step onboarding
- Progress tracking
- Real-time validation
- Responsive design
- Loading states
- Error handling

### Performance
- Optimized database queries
- Efficient score calculation
- Lazy loading components
- Caching where appropriate

## Testing

### Test the Complete Flow

1. Create a new user account
2. Complete profile form
3. Select a job role (e.g., Full Stack Developer)
4. Answer the 30 assessment questions
5. View calculated job readiness score
6. Log out and log back in
7. Verify score persists on dashboard

### Sample Test Data
- Use the `sample_questions.sql` file for Full Stack Developer questions
- Create additional questions for other roles as needed

## Future Enhancements

1. **Resume Analysis Integration**
   - Upload resume
   - Parse and score resume
   - Update resume_score in job readiness

2. **Project Portfolio Evaluation**
   - Link GitHub projects
   - Analyze code quality
   - Update project_score

3. **Mock Interviews**
   - AI-powered interview practice
   - Update interview_score based on performance

4. **Skill Progress Tracking**
   - Track improvement over time
   - Historical score data
   - Personalized learning paths

5. **Retake Assessments**
   - Allow users to retake after learning
   - Track improvement
   - Update scores

## Troubleshooting

### Common Issues

1. **Onboarding not triggered**
   - Check backend_token in localStorage
   - Verify API endpoint is accessible
   - Check browser console for errors

2. **Assessment not loading**
   - Ensure sample questions are loaded in database
   - Verify role_id matches existing role
   - Check network tab for API errors

3. **Score not displaying**
   - Ensure assessment was submitted successfully
   - Check database for job_readiness_scores entry
   - Verify is_current flag is true

## Support

For issues or questions:
1. Check the console logs (browser and server)
2. Verify database tables and data
3. Review API responses in Network tab
4. Check authentication token validity

## License

MIT License - See LICENSE file for details

---

**Built with**: Node.js, Express, Supabase, Next.js, React, Framer Motion, TailwindCSS
