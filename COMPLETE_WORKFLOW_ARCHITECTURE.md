# KALKI Platform - Complete Workflow & Architecture Documentation

## 📋 Table of Contents
1. [System Overview](#system-overview)
2. [Complete System Architecture](#complete-system-architecture)
3. [User Journey Workflows](#user-journey-workflows)
4. [Technical Workflows](#technical-workflows)
5. [Data Flow Diagrams](#data-flow-diagrams)
6. [API Workflows](#api-workflows)
7. [Deployment & Infrastructure](#deployment--infrastructure)
8. [Security Architecture](#security-architecture)
9. [Monitoring & Analytics](#monitoring--analytics)

---

## 🎯 System Overview

**KALKI** is an AI-powered career readiness platform that transforms how students prepare for their professional careers. The platform combines intelligent assessment, personalized learning, and AI-driven career tools to provide a comprehensive career development ecosystem.

### Core Components
- **AI Assessment Engine**: Dynamic 30-question assessments with real-time scoring
- **Learning Management System**: AI-generated courses with progress tracking
- **Career Tools Suite**: Resume builder, cover letter generator, portfolio manager
- **Interactive Coding Environment**: Real-time code execution and practice
- **Gamification & Social Features**: Competitions, leaderboards, peer learning
- **TPO Management Dashboard**: Placement officer tools for student tracking

### Technology Stack
```
Frontend:    Next.js 15 + React 19 + TailwindCSS
Backend:     Node.js + Express.js 5
Database:    Supabase (PostgreSQL) + Convex (Real-time)
AI Services:  Groq (Qwen-2.5-72B) + Google Gemini 2.0
Storage:     Cloudinary + Redis Cache
Deployment:  Vercel + Railway + Supabase
```

---

## 🏗️ Complete System Architecture

### High-Level Architecture
```
┌─────────────────────────────────────────────────────────────────────┐
│                          USER INTERFACE LAYER                        │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                    Next.js Frontend Application                 │ │
│  │  ┌─────────────┬─────────────┬─────────────┬─────────────┐     │ │
│  │  │  Dashboard  │ Assessment  │  Learning   │   Career    │     │ │
│  │  │             │             │  Platform   │   Tools      │     │ │
│  │  └─────────────┴─────────────┴─────────────┴─────────────┘     │ │
│  └─────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        APPLICATION LAYER                            │
│  ┌─────────────────────────────────────────────────────────────────┐ │
│  │                   Node.js Backend Services                      │ │
│  │  ┌─────────────┬─────────────┬─────────────┬─────────────┐     │ │
│  │  │   Auth &    │ Assessment  │   Learning  │   Career     │     │ │
│  │  │   Security  │   Engine    │   Services  │   Services   │     │ │
│  │  └─────────────┴─────────────┴─────────────┴─────────────┘     │ │
│  └─────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                                 │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐         │ │
│  │ PostgreSQL  │ Real-time   │    Media    │    Cache    │         │ │
│  │ (Supabase)  │   (Convex)  │ (Cloudinary)│   (Redis)   │         │ │
│  └─────────────┴─────────────┴─────────────┴─────────────┘         │ │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       EXTERNAL SERVICES                             │
│  ┌─────────────┬─────────────┬─────────────┬─────────────┐         │ │
│  │    Groq     │   Gemini    │ LaTeX Comp. │   Email     │         │ │
│  │    (AI)     │    (AI)     │             │  Service    │         │ │
│  └─────────────┴─────────────┴─────────────┴─────────────┘         │ │
└─────────────────────────────────────────────────────────────────────┘
```

### Component Architecture Details

#### Frontend Layer (Next.js 15)
```
frontend1/
├── app/                          # Next.js App Router
│   ├── auth/                     # Authentication pages
│   ├── dashboard/                # Main dashboard
│   ├── onboarding/               # User onboarding flow
│   ├── resumes/                  # Resume management
│   └── api/                      # API routes (if needed)
├── components/                   # Reusable components
│   ├── Onboarding/               # Onboarding components
│   ├── ui/                       # UI components
│   └── CoverLetter/              # Career tools
├── contexts/                     # React contexts
├── lib/                          # Utility libraries
└── utils/                        # Helper functions
```

#### Backend Layer (Express.js)
```
backend/
├── src/
│   ├── server.js                 # Main server file
│   ├── config/                   # Configuration files
│   ├── controllers/              # Route controllers
│   ├── middleware/               # Express middleware
│   ├── routes/                   # API routes
│   ├── services/                 # Business logic services
│   └── utils/                    # Utility functions
├── database/                     # Database schemas & migrations
└── logs/                         # Application logs
```

#### Database Schema (Supabase)
```
Core Tables:
├── auth.users                    # Supabase authentication
├── user_profiles                 # Extended user information
├── job_roles                     # Available job roles
├── user_roles                    # User-role relationships

Assessment System:
├── assessment_questions          # Question bank
├── user_assessments              # Assessment sessions
├── user_assessment_answers       # User responses
└── job_readiness_scores          # Calculated scores

Learning Platform:
├── courses                       # AI-generated courses
├── chapters                      # Course content
├── enrollments                   # User enrollments
└── course_progress               # Learning progress

Career Tools:
├── resumes                       # Generated resumes
├── cover_letters                 # Generated letters
├── portfolios                    # User portfolios
└── project_ideas                 # AI-generated ideas
```

---

## 🚀 User Journey Workflows

### 1. New User Onboarding Workflow
```
┌─────────────────────────────────────────────────────────────────────┐
│                    NEW USER ONBOARDING FLOW                          │
└─────────────────────────────────────────────────────────────────────┘

1. USER REGISTRATION
   │
   ├─ Visit landing page
   ├─ Click "Sign Up"
   ├─ Enter email/password
   ├─ Verify email (Supabase)
   └─ Auto-login after verification

2. PROFILE CREATION
   │
   ├─ Welcome screen with progress indicator
   ├─ Personal Information Form:
   │  ├─ Full Name (required)
   │  ├─ College Name (locked after save)
   │  ├─ Roll Number (locked after save)
   │  ├─ Phone Number (optional)
   │  └─ Profile Picture (Cloudinary upload)
   └─ Save → user_profiles table

3. ROLE SELECTION
   │
   ├─ Display available job roles (from job_roles)
   ├─ Allow free-text input for custom roles
   ├─ Show role descriptions and skills
   ├─ User selects/types role
   └─ Store in user_roles table

4. AI ASSESSMENT
   │
   ├─ Generate 30 questions via Groq API
   │  ├─ 10 Basic questions (30% weight)
   │  ├─ 10 Intermediate questions (40% weight)
   │  └─ 10 Advanced questions (30% weight)
   ├─ Start 30-minute timer
   ├─ Present questions (MCQ + Coding)
   ├─ Track time per question
   └─ Allow navigation between questions

5. ASSESSMENT SUBMISSION
   │
   ├─ Auto-submit on timer expiry
   ├─ Manual submit button
   ├─ Validate all questions answered
   ├─ Send answers to backend
   └─ Show submission confirmation

6. SCORE CALCULATION & RESULTS
   │
   ├─ Evaluate answers (MCQ comparison + Code execution)
   ├─ Calculate weighted score (0-1000)
   ├─ Generate skill gap analysis
   ├─ Create recommendations
   ├─ Store in job_readiness_scores
   └─ Display results dashboard

7. DASHBOARD ACCESS
   │
   ├─ Show overall readiness score
   ├─ Display category breakdowns
   ├─ Unlock learning recommendations
   └─ Enable career tools access
```

### 2. Learning Platform Workflow
```
┌─────────────────────────────────────────────────────────────────────┐
│                   AI COURSE GENERATION & LEARNING                    │
└─────────────────────────────────────────────────────────────────────┘

1. COURSE DISCOVERY
   │
   ├─ User visits Learning Dashboard
   ├─ Browse available courses
   ├─ Filter by role/skill/topic
   └─ View course previews

2. AI COURSE GENERATION (On-Demand)
   │
   ├─ User requests specific topic
   ├─ Groq API generates course outline
   │  ├─ Learning objectives
   │  ├─ Chapter structure
   │  ├─ Prerequisites
   │  └─ Estimated completion time
   ├─ Generate detailed chapters
   ├─ Create quiz questions
   └─ Store in courses/chapters tables

3. COURSE ENROLLMENT
   │
   ├─ User clicks "Enroll"
   ├─ Create enrollment record
   ├─ Initialize progress tracking
   ├─ Send welcome notification
   └─ Unlock first chapter

4. LEARNING EXPERIENCE
   │
   ├─ Chapter-by-chapter progression
   ├─ Interactive content (videos, code examples)
   ├─ Inline quizzes for knowledge check
   ├─ Progress tracking and analytics
   └─ Certificate generation on completion

5. PROGRESS TRACKING
   │
   ├─ Real-time progress updates
   ├─ Completion percentages
   ├─ Time spent per chapter
   ├─ Quiz performance metrics
   └─ Learning streak tracking
```

### 3. Career Tools Workflow
```
┌─────────────────────────────────────────────────────────────────────┐
│                     CAREER TOOLS SUITE                               │
└─────────────────────────────────────────────────────────────────────┘

1. RESUME BUILDER
   │
   ├─ User selects template
   ├─ AI analyzes user profile + assessment data
   ├─ Generate personalized content via Groq
   ├─ ATS optimization suggestions
   ├─ LaTeX compilation for PDF
   ├─ Preview and edit capabilities
   └─ Multiple export formats

2. COVER LETTER GENERATOR
   │
   ├─ User inputs job description
   ├─ AI analyzes job requirements
   ├─ Match with user skills/experience
   ├─ Generate customized letter
   ├─ Tone and style optimization
   └─ PDF export with formatting

3. PORTFOLIO MANAGER
   │
   ├─ Project showcase creation
   ├─ AI content enhancement
   ├─ Media upload (Cloudinary)
   ├─ SEO optimization
   ├─ Live preview
   └─ Public sharing options

4. PROJECT IDEAS GENERATOR
   │
   ├─ User specifies interests/tech stack
   ├─ Gemini API generates ideas
   ├─ Feasibility scoring
   ├─ Implementation guides
   ├─ Resource recommendations
   └─ GitHub repository suggestions
```

### 4. Coding Practice Workflow
```
┌─────────────────────────────────────────────────────────────────────┐
│                   INTERACTIVE CODING ENVIRONMENT                     │
└─────────────────────────────────────────────────────────────────────┘

1. ENVIRONMENT SETUP
   │
   ├─ User selects programming language
   ├─ Monaco Editor initialization
   ├─ Load starter code/template
   └─ Display problem statement

2. CODE EXECUTION
   │
   ├─ User writes code in editor
   ├─ Click "Run" button
   ├─ Code sent to backend VM2 sandbox
   ├─ Execute with test cases
   ├─ Return results/errors
   └─ Display output in real-time

3. COMPETITION MODE
   │
   ├─ Join live competition
   ├─ Real-time leaderboard (Convex)
   ├─ Time-limited challenges
   ├─ Automated judging
   └─ Performance analytics
```

---

## 🔧 Technical Workflows

### AI Assessment Generation Workflow
```
┌─────────────────────────────────────────────────────────────────────┐
│                AI ASSESSMENT QUESTION GENERATION                     │
└─────────────────────────────────────────────────────────────────────┘

1. ROLE ANALYSIS
   │
   ├─ Receive role name (e.g., "Full Stack Developer")
   ├─ Query job_roles table for similar roles
   ├─ Extract key skills and technologies
   └─ Prepare context for AI generation

2. GROQ API CALL
   │
   ├─ Construct prompt with role requirements
   ├─ Specify question format (MCQ + Coding)
   ├─ Request difficulty distribution (10-10-10)
   ├─ Include evaluation criteria
   └─ Send to Groq Qwen-2.5-72B model

3. QUESTION PROCESSING
   │
   ├─ Parse JSON response
   ├─ Validate question structure
   ├─ Add metadata (difficulty, skills, time)
   ├─ Generate unique IDs
   └─ Format for frontend consumption

4. ANSWER EVALUATION SETUP
   │
   ├─ Store correct answers securely
   ├─ Prepare test cases for coding questions
   ├─ Set up VM2 sandbox configuration
   └─ Cache questions for performance
```

### Score Calculation Algorithm
```
┌─────────────────────────────────────────────────────────────────────┐
│                   JOB READINESS SCORE CALCULATION                    │
└─────────────────────────────────────────────────────────────────────┘

Input: User answers array
Output: Readiness score (0-1000) + analytics

1. ANSWER EVALUATION
   │
   ├─ MCQ Evaluation:
   │  └─ Compare user_answer === correct_answer
   ├─ Coding Evaluation:
   │  ├─ Execute code in VM2 sandbox
   │  ├─ Run against test cases
   │  ├─ Check output matching
   │  └─ Performance/time limits
   └─ Calculate accuracy per difficulty

2. WEIGHTED SCORING
   │
   ├─ Basic Score = (correct_basic / 10) × 100
   ├─ Intermediate Score = (correct_inter / 10) × 100
   ├─ Advanced Score = (correct_advanced / 10) × 100
   │
   └─ Overall Score = (Basic×0.3 + Inter×0.4 + Adv×0.3) × 10

3. CATEGORY BREAKDOWN
   │
   ├─ Coding Score = Overall × 0.85
   ├─ Aptitude Score = Basic × 7.5
   ├─ Interview Score = Intermediate × 7
   └─ Resume Score = Calculated separately

4. SKILL GAP ANALYSIS
   │
   ├─ Basic < 70% → "fundamental_concepts"
   ├─ Intermediate < 60% → "intermediate_skills"
   ├─ Advanced < 50% → "advanced_concepts"
   └─ Generate improvement recommendations
```

### Real-time Leaderboard Workflow
```
┌─────────────────────────────────────────────────────────────────────┐
│                   REAL-TIME LEADERBOARD SYSTEM                       │
└─────────────────────────────────────────────────────────────────────┘

1. COMPETITION INITIALIZATION
   │
   ├─ Create competition in Convex
   ├─ Set start/end times
   ├─ Define rules and scoring
   └─ Notify registered users

2. LIVE PARTICIPATION
   │
   ├─ Users join via WebSocket
   ├─ Real-time code submissions
   ├─ Automated judging in background
   ├─ Score updates broadcasted
   └─ Leaderboard position changes

3. LEADERBOARD UPDATES
   │
   ├─ Sort by score (descending)
   ├─ Handle tie-breaking (time, submissions)
   ├─ Real-time position tracking
   ├─ Achievement notifications
   └─ Final rankings on completion
```

---

## 📊 Data Flow Diagrams

### User Authentication Flow
```
User Browser → Next.js App → Supabase Auth → JWT Token → API Requests
     │              │              │              │              │
     └─ Login Form  └─ Auth Context └─ Email Verify └─ Local Storage └─ Backend
```

### Assessment Data Flow
```
User Answer → Frontend State → API Call → Assessment Controller → Answer Evaluation
     │              │              │              │              │
     └─ Validation  └─ Progress    └─ JWT Auth    └─ Score Calc   └─ Database Save
```

### AI Content Generation Flow
```
User Request → Frontend → API Route → AI Service → Content Processing → Database
     │              │              │              │              │              │
     └─ Parameters  └─ Validation  └─ Rate Limit  └─ Groq/Gemini └─ Formatting   └─ Cache
```

### File Upload Flow
```
User File → Frontend → Multer → Cloudinary → URL Response → Database Save
     │              │              │              │              │              │
     └─ Validation  └─ Progress    └─ Processing  └─ CDN         └─ Metadata     └─ Reference
```

---

## 🔌 API Workflows

### Authentication APIs
```
POST /api/auth/login
├── Input: { email, password }
├── Process: Supabase auth
└── Output: { token, user }

POST /api/auth/register
├── Input: { email, password, name }
├── Process: Supabase user creation
└── Output: { success, verification_sent }

POST /api/auth/refresh
├── Input: { refresh_token }
├── Process: JWT refresh
└── Output: { token, expires_in }
```

### Assessment APIs
```
GET /api/assessment/questions?role=Full%20Stack%20Developer
├── Input: role name (query param)
├── Process: Groq AI generation
└── Output: { questions: [...] }

POST /api/assessment/submit
├── Input: { assessment_id, answers: [...] }
├── Process: Answer evaluation + scoring
└── Output: { score, breakdown, recommendations }

GET /api/assessment/results/:userId
├── Input: user ID
├── Process: Database query
└── Output: { scores, history, analytics }
```

### Profile Management APIs
```
GET /api/profile
├── Input: JWT token
├── Process: Database query
└── Output: { profile: {...} }

PUT /api/profile
├── Input: { profile_data }
├── Process: Validation + update
└── Output: { success, updated_profile }

POST /api/profile/onboarding
├── Input: { step, data }
├── Process: Step validation + save
└── Output: { next_step, progress }
```

### Career Tools APIs
```
POST /api/resume/generate
├── Input: { template_id, job_description? }
├── Process: AI content + LaTeX compilation
└── Output: { resume_id, pdf_url, content }

POST /api/cover-letter/generate
├── Input: { job_posting, user_profile }
├── Process: AI analysis + generation
└── Output: { letter_id, content, pdf_url }

POST /api/project-ideas/generate
├── Input: { interests, tech_stack, difficulty }
├── Process: Gemini AI generation
└── Output: { ideas: [...], resources }
```

---

## 🚀 Deployment & Infrastructure

### Production Architecture
```
┌─────────────────────────────────────────────────────────────────────┐
│                          PRODUCTION SETUP                            │
└─────────────────────────────────────────────────────────────────────┘

Load Balancer (Cloudflare/Nginx)
        │
    ┌───┼───┐
    │       │
Frontend    Backend
(Vercel)    (Railway)
    │       │
    └───────┼───────┐
            │       │
        Database    Real-time
        (Supabase)  (Convex)
            │       │
            └───────┼───────┐
                    │       │
                Media       AI Services
              (Cloudinary)  (Groq/Gemini)
```

### CI/CD Pipeline
```
Git Push → GitHub Actions → Testing → Build → Deploy
    │              │              │              │              │
    └─ Webhook     └─ Linting     └─ Unit Tests  └─ Docker      └─ Production
```

### Environment Configuration
```
Production Environment Variables:
├── FRONTEND_URL=https://kalki-platform.com
├── BACKEND_URL=https://api.kalki-platform.com
├── SUPABASE_URL=https://xyz.supabase.co
├── SUPABASE_ANON_KEY=...
├── SUPABASE_SERVICE_KEY=...
├── GROQ_API_KEY=...
├── GEMINI_API_KEY=...
├── CLOUDINARY_CLOUD_NAME=...
├── REDIS_URL=...
├── JWT_SECRET=...
└── EMAIL_SERVICE_KEY=...
```

---

## 🔒 Security Architecture

### Authentication & Authorization
```
1. JWT Token-based Authentication
   ├── Access tokens (15 minutes)
   ├── Refresh tokens (7 days)
   └── Secure HTTP-only cookies

2. Role-based Access Control
   ├── Student: Basic features
   ├── TPO: Student management
   └── Admin: System administration

3. Row Level Security (Supabase)
   ├── Users access only their data
   ├── TPO access their college students
   └── Admin access all data
```

### API Security
```
1. Rate Limiting
   ├── 100 requests per minute (authenticated)
   ├── 10 requests per minute (unauthenticated)
   └── Redis-based tracking

2. Input Validation
   ├── Joi schema validation
   ├── SQL injection prevention
   └── XSS protection

3. Data Protection
   ├── HTTPS everywhere
   ├── Sensitive data encryption
   └── Secure file uploads
```

### Monitoring & Logging
```
1. Application Logging
   ├── Winston structured logging
   ├── Error tracking with Sentry
   └── Performance monitoring

2. Security Monitoring
   ├── Failed login attempts
   ├── Suspicious API patterns
   └── Data access auditing
```

---

## 📈 Monitoring & Analytics

### Application Metrics
```
1. Performance Monitoring
   ├── API response times
   ├── Database query performance
   ├── AI service latency
   └── Frontend load times

2. User Analytics
   ├── User engagement metrics
   ├── Feature usage statistics
   ├── Conversion funnels
   └── Retention analysis

3. Business Intelligence
   ├── Assessment completion rates
   ├── Course enrollment trends
   ├── Career tool usage
   └── Placement success metrics
```

### Alerting System
```
1. Critical Alerts
   ├── Service downtime
   ├── Database connection issues
   ├── AI service failures
   └── Security breaches

2. Performance Alerts
   ├── High error rates
   ├── Slow response times
   └── Resource exhaustion
```

---

## 🎯 System Scaling Strategy

### Horizontal Scaling
```
1. Frontend (Vercel)
   ├── Global CDN distribution
   ├── Automatic scaling
   └── Edge function optimization

2. Backend (Railway)
   ├── Container orchestration
   ├── Auto-scaling based on load
   └── Load balancer integration

3. Database (Supabase)
   ├── Connection pooling
   ├── Read replicas
   └── Automatic scaling
```

### Caching Strategy
```
1. Redis Cache Layers
   ├── Session storage
   ├── API response caching
   ├── Assessment question caching
   └── Leaderboard data

2. CDN Caching
   ├── Static assets
   ├── Generated PDFs
   └── Image optimizations
```

### AI Service Optimization
```
1. Request Batching
   ├── Multiple questions in single request
   ├── Content generation queuing
   └── Rate limit management

2. Response Caching
   ├── Generated content caching
   ├── Assessment question caching
   └── AI response memoization
```

---

**System Status**: ✅ Production Ready
**Architecture Version**: 2.0.0
**Last Updated**: December 24, 2025
**Scalability**: 10,000+ concurrent users
**Availability**: 99.9% uptime target