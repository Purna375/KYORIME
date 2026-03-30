# Coding Practice System - Complete Architecture Documentation

## Table of Contents
1. [System Overview](#system-overview)
2. [Architecture Design](#architecture-design)
3. [Database Schema](#database-schema)
4. [API Reference](#api-reference)
5. [Frontend Components](#frontend-components)
6. [AI Integration](#ai-integration)
7. [Scoring Algorithm](#scoring-algorithm)
8. [Security Considerations](#security-considerations)
9. [Setup & Deployment](#setup--deployment)
10. [User Workflows](#user-workflows)

---

## System Overview

The **Coding Practice System** is an AI-powered, role-based coding challenge platform designed for job readiness assessment. It provides:

- **AI-Generated Problems**: Custom coding challenges based on job roles (Backend Developer, Data Analyst, etc.)
- **Secure Code Execution**: Sandboxed execution using Judge0 API
- **Rule-Based Scoring**: Transparent, non-AI scoring based on test case pass rates
- **AI Feedback**: Personalized learning insights after evaluation
- **Job Readiness Integration**: Coding performance contributes to overall readiness score

### Key Principles

✅ **AI for Generation Only**: AI generates problems and feedback, NEVER judges correctness  
✅ **Rule-Based Evaluation**: Test cases and scoring are deterministic and transparent  
✅ **Security First**: All code execution happens in isolated sandboxes  
✅ **Fair Assessment**: Problems are frozen before attempts to ensure consistency  

---

## Architecture Design

### High-Level Architecture

```
┌─────────────┐
│   Frontend  │
│  (Next.js)  │
└──────┬──────┘
       │
       │ HTTPS
       ▼
┌─────────────────────────────────────┐
│      Backend API (Express.js)       │
├─────────────────────────────────────┤
│  Controllers                        │
│  - Problem Generation Controller    │
│  - Submission Controller            │
│  - Feedback Controller              │
└──┬──────────┬──────────┬───────────┘
   │          │          │
   │          │          │
   ▼          ▼          ▼
┌──────┐  ┌──────┐  ┌─────────┐
│ Groq │  │Judge0│  │PostgreSQL│
│  AI  │  │ API  │  │Database  │
└──────┘  └──────┘  └─────────┘
```

### Component Responsibilities

| Component | Responsibility | Technology |
|-----------|---------------|------------|
| **Frontend** | User interface, code editor, results display | Next.js, React, Framer Motion |
| **Backend API** | Request handling, business logic, orchestration | Express.js, Node.js |
| **AI Service** | Problem generation, feedback generation | Groq API (Llama 3.3 70B) |
| **Execution Service** | Secure code execution | Judge0 CE API |
| **Scoring Service** | Rule-based score calculation | Custom Algorithm |
| **Database** | Data persistence | PostgreSQL |

---

## Database Schema

### Core Tables

#### 1. `coding_problems`
Stores AI-generated problems (frozen after generation)

```sql
CREATE TABLE coding_problems (
    id SERIAL PRIMARY KEY,
    problem_id VARCHAR(50) UNIQUE NOT NULL,
    role VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    category VARCHAR(100),
    input_format TEXT NOT NULL,
    output_format TEXT NOT NULL,
    constraints TEXT NOT NULL,
    time_limit INTEGER DEFAULT 2000,        -- ms
    memory_limit INTEGER DEFAULT 256000,    -- KB
    is_frozen BOOLEAN DEFAULT FALSE,        -- Once true, immutable
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. `coding_test_cases`
Public and private test cases for each problem

```sql
CREATE TABLE coding_test_cases (
    id SERIAL PRIMARY KEY,
    problem_id VARCHAR(50) REFERENCES coding_problems(problem_id),
    input TEXT NOT NULL,
    expected_output TEXT NOT NULL,
    is_public BOOLEAN DEFAULT FALSE,        -- Visible to users
    is_sample BOOLEAN DEFAULT FALSE,        -- Sample in description
    test_case_number INTEGER NOT NULL,
    weight INTEGER DEFAULT 1                -- For scoring
);
```

#### 3. `coding_submissions`
User code submissions and evaluation results

```sql
CREATE TABLE coding_submissions (
    id SERIAL PRIMARY KEY,
    submission_id VARCHAR(50) UNIQUE NOT NULL,
    user_id INTEGER REFERENCES users(id),
    problem_id VARCHAR(50) REFERENCES coding_problems(problem_id),
    language VARCHAR(50) NOT NULL,
    code TEXT NOT NULL,
    status VARCHAR(50),                     -- Pending, Running, Completed, Error
    score DECIMAL(5,2) DEFAULT 0.00,        -- 0-100
    total_test_cases INTEGER DEFAULT 0,
    passed_test_cases INTEGER DEFAULT 0,
    avg_execution_time DECIMAL(10,2),
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 4. `coding_ai_feedback`
AI-generated feedback for submissions

```sql
CREATE TABLE coding_ai_feedback (
    id SERIAL PRIMARY KEY,
    submission_id VARCHAR(50) REFERENCES coding_submissions(submission_id),
    overall_analysis TEXT,
    correctness_feedback TEXT,
    optimization_suggestions TEXT,
    best_practices TEXT,
    edge_cases_missed TEXT,
    strengths JSONB,
    weaknesses JSONB,
    recommended_topics JSONB,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 5. `user_coding_progress`
Tracks overall coding practice progress

```sql
CREATE TABLE user_coding_progress (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE REFERENCES users(id),
    total_problems_attempted INTEGER DEFAULT 0,
    total_problems_solved INTEGER DEFAULT 0,
    average_score DECIMAL(5,2) DEFAULT 0.00,
    easy_solved INTEGER DEFAULT 0,
    medium_solved INTEGER DEFAULT 0,
    hard_solved INTEGER DEFAULT 0,
    coding_readiness_score DECIMAL(5,2) DEFAULT 0.00
);
```

---

## API Reference

### Problem Generation

#### POST `/api/coding-practice/generate-problem`
Generate a new AI-powered coding problem

**Request Body:**
```json
{
  "role": "Backend Developer",
  "competitionType": "CodeVita",
  "difficulty": "Medium",
  "category": "Arrays"
}
```

**Response:**
```json
{
  "success": true,
  "problem": {
    "problem_id": "CP-1234567890-abcd1234",
    "title": "API Rate Limiter",
    "description": "Design a rate limiter...",
    "difficulty": "Medium",
    "category": "Design",
    "input_format": "...",
    "output_format": "...",
    "constraints": "...",
    "time_limit": 2000,
    "memory_limit": 256000,
    "publicTestCases": [...]
  }
}
```

### Code Submission

#### POST `/api/coding-practice/submit`
Submit code for evaluation

**Request Body:**
```json
{
  "problemId": "CP-1234567890-abcd1234",
  "code": "def solve():\n    ...",
  "language": "python"
}
```

**Response (Immediate):**
```json
{
  "success": true,
  "submissionId": "SUB-1234567890-xyz789",
  "message": "Submission received and being evaluated",
  "attemptNumber": 1
}
```

### Get Submission Results

#### GET `/api/coding-practice/submissions/:submissionId`
Get submission evaluation results

**Response:**
```json
{
  "success": true,
  "submission": {
    "submission_id": "SUB-1234567890-xyz789",
    "status": "Completed",
    "score": 85.50,
    "total_test_cases": 6,
    "passed_test_cases": 5,
    "failed_test_cases": 1,
    "avg_execution_time": 45.23,
    "avg_memory_used": 12345.67,
    "testResults": [
      {
        "test_case_number": 1,
        "status": "Accepted",
        "is_public": true,
        "execution_time": 42.5,
        "memory_used": 12000
      },
      ...
    ]
  }
}
```

### AI Feedback

#### POST `/api/coding-practice/submissions/:submissionId/feedback`
Generate AI feedback for a submission

**Response:**
```json
{
  "success": true,
  "feedback": {
    "overall_analysis": "Your solution demonstrates...",
    "correctness_feedback": "The logic fails on...",
    "optimization_suggestions": "Consider using...",
    "best_practices": "Code quality could improve by...",
    "edge_cases_missed": "Your code doesn't handle...",
    "strengths": ["Good variable naming", "Efficient algorithm"],
    "weaknesses": ["Missing edge case handling"],
    "recommended_topics": ["Hash Tables", "Time Complexity Analysis"]
  }
}
```

---

## Frontend Components

### Component Structure

```
CodingPractice/
├── ProblemGenerator.jsx      # Role selection & AI problem generation
├── ProblemDisplay.jsx         # Display problem details
├── CodeEditor.jsx             # In-browser code editor
├── TestResults.jsx            # Test case results & scoring
└── FeedbackPanel.jsx          # AI-generated feedback
```

### User Flow

1. **Browse/Generate**: User browses existing problems or generates new ones
2. **Problem View**: Display problem with input/output format, constraints, samples
3. **Code Editor**: Write solution in preferred language
4. **Submit & Execute**: Code runs against all test cases via Judge0
5. **Results**: View scores, test case results, performance metrics
6. **Feedback**: Get AI-powered insights for improvement

---

## AI Integration

### Groq AI Service

**Purpose**: Generate problems and feedback (NOT for judging correctness)

**Model**: `llama-3.3-70b-versatile`

### Problem Generation Prompt Strategy

```
Generate a coding problem for:
- Role: {role}
- Difficulty: {difficulty}
- Category: {category}

Include:
1. Clear problem statement
2. Input/output specifications
3. Constraints
4. 2 sample test cases (in description)
5. 2 public test cases (for validation)
6. 2 private test cases (hidden, for scoring)

Format: JSON with exact structure
```

### Feedback Generation Prompt Strategy

```
Analyze this code submission:
- Problem: {problem}
- Code: {code}
- Language: {language}
- Score: {score}/100
- Failed Tests: {failedTests}

Provide:
1. Overall analysis
2. Logic errors & fixes
3. Optimization suggestions
4. Best practices
5. Edge cases missed
6. Strengths & weaknesses
7. Learning recommendations
```

---

## Scoring Algorithm

### Rule-Based Scoring (NO AI)

**Formula:**
```
Final Score = (TestCaseScore × 0.80) + (PerformanceScore × 0.15) + (PartialCredit × 0.05)
```

### Components

#### 1. Test Case Score (80% weight)
```javascript
passedTests / totalTests × 100
```

#### 2. Performance Score (15% weight)
Based on time and memory efficiency:
- **Excellent** (<=25% of limit): 100 points
- **Good** (<=50% of limit): 80 points
- **Fair** (<=75% of limit): 60 points
- **Acceptable** (<=100% of limit): 40 points

#### 3. Partial Credit (5% weight)
- Awarded for "Wrong Answer" with 50%+ output match
- No credit for compilation errors

### Job Readiness Integration

```javascript
Coding Readiness = (AvgScore × 0.6) + (VolumeBonus × 0.25) + (DiversityBonus × 0.15)
```

- **Volume Bonus**: Max 25 points for 30+ problems
- **Diversity Bonus**: Points for solving Easy/Medium/Hard

---

## Security Considerations

### Code Execution Security

✅ **Sandboxed Execution**: All code runs in Judge0 isolated containers  
✅ **No Direct Execution**: Backend NEVER executes user code directly  
✅ **Network Disabled**: Judge0 containers have no network access  
✅ **Resource Limits**: Time (2s) and memory (256MB) limits enforced  
✅ **Input Validation**: All inputs sanitized before execution  

### Test Case Privacy

✅ **Hidden Test Cases**: Private test cases never exposed to users  
✅ **Frozen Problems**: Problems cannot be modified after creation  
✅ **Output Masking**: Private test outputs not shown in results  

### API Security

✅ **Authentication**: All routes require valid JWT token  
✅ **Rate Limiting**: Prevent abuse with request throttling  
✅ **Input Sanitization**: XSS and injection prevention  
✅ **CORS**: Restricted to frontend domain  

---

## Setup & Deployment

### Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:password@your-db-host:5432/kalki

# AI Service
GROQ_API_KEY=your_groq_api_key
GROQ_MODEL=llama-3.3-70b-versatile

# Judge0 (RapidAPI or Self-Hosted)
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_rapidapi_key
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com

# Server
PORT=5000
NODE_ENV=production
FRONTEND_URL=https://your-frontend.com
```

### Database Setup

```bash
# Run schema
psql -U postgres -d kalki -f backend/database/coding_practice_schema.sql
```

### Installation

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend1
npm install
npm run dev
```

### Deployment Checklist

- [ ] Database schema deployed
- [ ] Environment variables configured
- [ ] Judge0 API access verified
- [ ] Groq API key valid
- [ ] CORS settings updated for production
- [ ] Rate limiting configured
- [ ] Logging enabled
- [ ] Error monitoring setup

---

## User Workflows

### Workflow 1: Generate and Solve Custom Problem

1. User clicks "Generate Problem"
2. Selects job role (e.g., "Backend Developer")
3. Chooses difficulty and category
4. AI generates problem (with test cases)
5. Problem is frozen and stored in database
6. User writes code in editor
7. Clicks "Run Code"
8. Code executes against all test cases via Judge0
9. Rule-based scoring calculates final score
10. Results displayed with test case details
11. User requests AI feedback
12. AI analyzes code and provides insights
13. Progress updates in user profile

### Workflow 2: Browse and Solve Existing Problems

1. User browses problem list
2. Filters by role/difficulty/category
3. Selects a problem
4. Reads problem description and examples
5. Writes solution in editor
6. Submits code
7. (Same execution and feedback flow as above)

### Workflow 3: Review Progress

1. User navigates to progress dashboard
2. Views:
   - Total problems attempted/solved
   - Average score
   - Difficulty breakdown
   - Coding readiness score
   - Recent submissions
   - Recommended topics

---

## System Capabilities Summary

| Feature | Status | Technology |
|---------|--------|------------|
| AI Problem Generation | ✅ Implemented | Groq (Llama 3.3 70B) |
| Role-Based Problems | ✅ Implemented | Custom Prompts |
| Secure Code Execution | ✅ Implemented | Judge0 API |
| Multi-Language Support | ✅ Implemented | 10+ languages |
| Rule-Based Scoring | ✅ Implemented | Custom Algorithm |
| AI Feedback | ✅ Implemented | Groq (Llama 3.3 70B) |
| Test Case Management | ✅ Implemented | PostgreSQL |
| Job Readiness Integration | ✅ Implemented | Score Aggregation |
| Progress Tracking | ✅ Implemented | User Analytics |
| Public/Private Tests | ✅ Implemented | Database Schema |

---

## Academic Project Suitability

This system is designed for final-year academic projects with:

✅ **Clear AI/Non-AI Separation**: AI assists, doesn't judge  
✅ **Transparent Scoring**: Reviewers can verify scoring logic  
✅ **Scalable Architecture**: Can handle multiple concurrent users  
✅ **Security Best Practices**: Production-ready security measures  
✅ **Complete Documentation**: Comprehensive technical documentation  
✅ **Real-World Application**: Practical job readiness tool  

---

## Future Enhancements

- [ ] Real-time collaborative coding
- [ ] Video solution explanations
- [ ] Contest mode with leaderboards
- [ ] Company-specific problem sets
- [ ] Code plagiarism detection
- [ ] IDE integration (VS Code extension)
- [ ] Mobile app
- [ ] Peer code reviews

---

**System Version:** 1.0.0  
**Last Updated:** January 20, 2026  
**Documentation Status:** Complete
