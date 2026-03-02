# Job Readiness Assessment System Architecture

## System Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER AUTHENTICATION                          │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │                               │
              New User                        Existing User
                    │                               │
                    ▼                               ▼
         ┌──────────────────┐              ┌──────────────┐
         │  Onboarding Flow │              │  Dashboard   │
         └──────────────────┘              └──────────────┘
                    │                               │
    ┌───────────────┼───────────────┐              │
    │               │               │              │
    ▼               ▼               ▼              │
┌────────┐   ┌──────────┐   ┌─────────────┐      │
│Profile │   │   Role   │   │ Assessment  │      │
│  Form  │──▶│Selection │──▶│  (30 MCQs)  │      │
└────────┘   └──────────┘   └─────────────┘      │
                                    │              │
                                    ▼              │
                           ┌─────────────────┐    │
                           │ Score Calculation│    │
                           └─────────────────┘    │
                                    │              │
                                    ▼              │
                           ┌─────────────────┐    │
                           │   Dashboard     │◀───┘
                           │ (Actual Score)  │
                           └─────────────────┘
```

## Database Schema Relationships

```
┌──────────────────┐
│   auth.users     │
│  (Supabase)      │
└────────┬─────────┘
         │
         │ 1:1
         ▼
┌──────────────────┐         ┌─────────────────┐
│  user_profiles   │         │   job_roles     │
│                  │         │                 │
│ - id (FK)        │         │ - id (PK)       │
│ - full_name      │         │ - role_name     │
│ - college_name   │         │ - category      │
│ - roll_number    │         │ - skills        │
│ - onboarding     │         └────────┬────────┘
└────────┬─────────┘                  │
         │                            │
         │ M:N                        │
         ▼                            │
┌──────────────────┐                 │
│   user_roles     │◀────────────────┘
│                  │
│ - user_id (FK)   │
│ - role_id (FK)   │
│ - is_primary     │
└────────┬─────────┘
         │
         │ 1:M
         ▼
┌──────────────────────┐      ┌─────────────────────────┐
│  user_assessments    │      │  assessment_questions   │
│                      │      │                         │
│ - id (PK)            │      │ - id (PK)               │
│ - user_id (FK)       │      │ - role_id (FK)          │
│ - role_id (FK)       │      │ - question_text         │
│ - status             │      │ - difficulty_level      │
│ - correct_answers    │      │ - options               │
│ - scores             │      │ - correct_answer        │
└──────────┬───────────┘      └────────┬────────────────┘
           │                           │
           │ 1:M                       │
           ▼                           │
┌──────────────────────┐              │
│ user_assessment_     │              │
│     answers          │◀─────────────┘
│                      │
│ - assessment_id (FK) │
│ - question_id (FK)   │
│ - user_answer        │
│ - is_correct         │
└──────────────────────┘
           │
           │ 1:1
           ▼
┌──────────────────────┐
│ job_readiness_scores │
│                      │
│ - user_id (FK)       │
│ - role_id (FK)       │
│ - assessment_id (FK) │
│ - overall_score      │
│ - category_scores    │
│ - skill_gaps         │
│ - recommendations    │
└──────────────────────┘
```

## Component Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Next.js)                    │
└─────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                          Pages                                │
├──────────────────────────────────────────────────────────────┤
│  /auth/callback  │  /onboarding  │  /dashboard              │
└──────────────────────────────────────────────────────────────┘
                            │
                ┌───────────┼───────────┐
                │           │           │
                ▼           ▼           ▼
┌────────────────────┐ ┌──────────┐ ┌──────────────┐
│ OnboardingFlow     │ │RoleSelect│ │  Assessment  │
│                    │ │          │ │              │
│ ┌────────────────┐ │ │          │ │              │
│ │ ProfileForm    │ │ │          │ │              │
│ └────────────────┘ │ │          │ │              │
└────────────────────┘ └──────────┘ └──────────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │   API Client        │
                 │  (jobReadinessAPI)  │
                 └─────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    Backend (Express.js)                  │
└─────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                         Routes                                │
├──────────────────────────────────────────────────────────────┤
│  /api/profile/*  │  /api/assessment/*                        │
└──────────────────────────────────────────────────────────────┘
        │                       │
        ▼                       ▼
┌────────────────┐    ┌─────────────────────┐
│ Profile        │    │  Assessment         │
│ Controller     │    │  Controller         │
│                │    │                     │
│ - getProfile   │    │ - getQuestions      │
│ - upsertProfile│    │ - startAssessment   │
│ - selectRole   │    │ - submitAssessment  │
│ - onboarding   │    │ - calculateScore    │
└────────────────┘    └─────────────────────┘
        │                       │
        └───────────┬───────────┘
                    ▼
         ┌─────────────────────┐
         │  Supabase Client    │
         │                     │
         │ - Authentication    │
         │ - Database (CRUD)   │
         │ - Row Level Security│
         └─────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│              PostgreSQL Database (Supabase)              │
└─────────────────────────────────────────────────────────┘
```

## Assessment Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Assessment Process                        │
└─────────────────────────────────────────────────────────────┘

1. START ASSESSMENT
   │
   ├─ Create assessment record in user_assessments
   │  - user_id, role_id, status: 'in_progress'
   │
   ├─ Fetch 30 questions
   │  - 10 Basic (difficulty_level = 'basic')
   │  - 10 Intermediate (difficulty_level = 'intermediate')  
   │  - 10 Advanced (difficulty_level = 'advanced')
   │
   └─ Start 30-minute timer

2. USER ANSWERS QUESTIONS
   │
   ├─ Display question with options
   ├─ Track time per question
   ├─ Store answer in local state
   └─ Navigate between questions

3. SUBMIT ASSESSMENT
   │
   ├─ Send all 30 answers to backend
   │  [{question_id, user_answer, time_taken}]
   │
   └─ Backend processes submission

4. SCORE CALCULATION
   │
   ├─ Compare user_answer with correct_answer
   │  - Mark each answer as correct/incorrect
   │  - Count correct answers by difficulty
   │
   ├─ Calculate scores
   │  Basic Score    = (basic_correct / 10) * 100
   │  Inter Score    = (intermediate_correct / 10) * 100
   │  Advanced Score = (advanced_correct / 10) * 100
   │
   ├─ Calculate overall score (0-1000)
   │  Overall = (Basic * 0.3 + Inter * 0.4 + Adv * 0.3) * 10
   │
   ├─ Calculate category scores
   │  Coding Score    = Overall * 0.85
   │  Aptitude Score  = Basic * 7.5
   │  Interview Score = Inter * 7
   │
   ├─ Identify skill gaps
   │  - Basic < 70%    → fundamental_concepts
   │  - Inter < 60%    → intermediate_skills
   │  - Advanced < 50% → advanced_concepts
   │
   └─ Generate recommendations

5. SAVE RESULTS
   │
   ├─ Update user_assessments
   │  - status: 'completed'
   │  - correct_answers, total_score
   │  - breakdown by difficulty
   │
   ├─ Save user_assessment_answers (30 records)
   │  - Each answer with is_correct flag
   │
   └─ Save job_readiness_scores
      - overall_score, category_scores
      - skill_gaps, recommendations
      - is_current: true

6. DISPLAY RESULTS
   │
   ├─ Show overall score (0-1000)
   ├─ Show accuracy percentage
   ├─ Show time taken
   └─ Redirect to dashboard
```

## Scoring Algorithm

```
┌──────────────────────────────────────────────────────────┐
│              Job Readiness Score Breakdown                │
└──────────────────────────────────────────────────────────┘

Assessment Questions (30 total):
├─ Basic (10 questions)       → 30% weight
├─ Intermediate (10 questions)→ 40% weight
└─ Advanced (10 questions)    → 30% weight

Overall Score Calculation:
═══════════════════════════════════════════════════════════
basicScore = (basic_correct / 10) * 100
intermediateScore = (intermediate_correct / 10) * 100
advancedScore = (advanced_correct / 10) * 100

overallScore = (
  basicScore * 0.3 + 
  intermediateScore * 0.4 + 
  advancedScore * 0.3
) * 10

Range: 0 - 1000
═══════════════════════════════════════════════════════════

Category Scores:
├─ Coding Score    = overallScore * 0.85
├─ Aptitude Score  = basicScore * 7.5
├─ Interview Score = intermediateScore * 7
├─ Resume Score    = 0 (calculated separately)
└─ Project Score   = 0 (calculated separately)

Score Grades:
├─ 900-1000 → A+  (Excellent)
├─ 800-899  → A   (Very Good)
├─ 700-799  → B+  (Good)
├─ 600-699  → B   (Above Average)
├─ 500-599  → C+  (Average)
├─ 400-499  → C   (Below Average)
└─ 0-399    → D   (Needs Improvement)
```

## Security Architecture

```
┌──────────────────────────────────────────────────────────┐
│                   Security Layers                         │
└──────────────────────────────────────────────────────────┘

1. Authentication (Supabase)
   ├─ JWT tokens
   ├─ Session management
   └─ Email verification

2. Authorization (Row Level Security)
   ├─ Users can only access their own data
   ├─ Policies on all tables
   └─ Service role for admin operations

3. API Security
   ├─ JWT verification middleware
   ├─ Rate limiting
   ├─ CORS configuration
   └─ Input validation

4. Data Protection
   ├─ College info locked after first save
   ├─ Password hashing
   ├─ Environment variables
   └─ HTTPS in production
```

## Deployment Architecture

```
┌────────────────────────────────────────────────────────┐
│                  Production Setup                       │
└────────────────────────────────────────────────────────┘

Frontend (Vercel/Netlify)
├─ Next.js App
├─ Static Assets
├─ API Routes (if using Next.js API)
└─ CDN Distribution

Backend (Railway/Heroku/AWS)
├─ Express.js Server
├─ Environment Variables
├─ PM2 Process Manager
└─ Load Balancer (if needed)

Database (Supabase)
├─ PostgreSQL
├─ Authentication
├─ Real-time subscriptions
├─ Row Level Security
└─ Automatic Backups

Monitoring
├─ Error tracking (Sentry)
├─ Analytics (Google Analytics)
├─ Performance monitoring
└─ Uptime monitoring
```

---

**System Version**: 1.0.0
**Last Updated**: December 22, 2025
**Architecture Status**: ✅ Production Ready
