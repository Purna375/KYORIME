# KALKI Platform - Complete API Reference & Workflows

## 📋 API Overview

The KALKI platform provides a comprehensive REST API for all platform features. The API is built with Express.js and follows RESTful conventions with JSON responses.

### Base URL
```
Production: https://api.kalki-platform.com
Development: https://kyorime.vercel.app
```

### Authentication
All API endpoints (except auth) require JWT token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## 🔐 Authentication APIs

### POST /api/auth/register
Register a new user account.

**Request:**
```json
{
  "email": "student@college.edu",
  "password": "secure_password",
  "full_name": "John Doe",
  "college_name": "ABC University"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful. Please check your email for verification.",
  "user_id": "uuid"
}
```

**Workflow:**
1. Validate input data
2. Create user in Supabase Auth
3. Send verification email
4. Return success response

### POST /api/auth/login
Authenticate user and return JWT token.

**Request:**
```json
{
  "email": "student@college.edu",
  "password": "secure_password"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "uuid",
    "email": "student@college.edu",
    "full_name": "John Doe"
  },
  "expires_in": 900
}
```

### POST /api/auth/verify-email
Verify user email with token.

**Request:**
```json
{
  "token": "verification_token"
}
```

### POST /api/auth/forgot-password
Initiate password reset.

**Request:**
```json
{
  "email": "student@college.edu"
}
```

---

## 👤 Profile Management APIs

### GET /api/profile
Get current user profile.

**Response:**
```json
{
  "success": true,
  "profile": {
    "id": "uuid",
    "full_name": "John Doe",
    "college_name": "ABC University",
    "roll_number": "CS2021001",
    "phone": "+1234567890",
    "profile_image_url": "https://cloudinary.com/...",
    "onboarding_completed": true,
    "created_at": "2025-12-24T10:00:00Z"
  }
}
```

### PUT /api/profile
Update user profile.

**Request:**
```json
{
  "full_name": "John Smith",
  "phone": "+1234567890",
  "profile_image": "base64_encoded_image"
}
```

**Workflow:**
1. Validate input (college/roll locked after first save)
2. Upload image to Cloudinary if provided
3. Update profile in database
4. Return updated profile

### POST /api/profile/onboarding
Update onboarding progress.

**Request:**
```json
{
  "step": "role_selection",
  "data": {
    "primary_role": "Full Stack Developer"
  }
}
```

---

## 📝 Assessment APIs

### GET /api/assessment/questions
Generate AI-powered assessment questions.

**Query Parameters:**
- `role` (string): Job role name (e.g., "Full Stack Developer")

**Response:**
```json
{
  "success": true,
  "questions": [
    {
      "id": "q1",
      "question_type": "mcq",
      "difficulty_level": "basic",
      "skill_tested": "JavaScript Fundamentals",
      "time_limit": 120,
      "points": 10,
      "question_text": "What is closure in JavaScript?",
      "options": ["A", "B", "C", "D"]
    },
    {
      "id": "q2",
      "question_type": "coding",
      "difficulty_level": "intermediate",
      "skill_tested": "Algorithm Implementation",
      "language": "javascript",
      "problem_text": "Implement binary search algorithm",
      "starter_code": "function binarySearch(arr, target) {\n  // Your code here\n}",
      "test_cases": [
        {
          "input": "[[1,2,3,4,5], 3]",
          "expected_output": "2"
        }
      ]
    }
  ],
  "total": 30
}
```

**Workflow:**
1. Validate role parameter
2. Call Groq AI to generate questions
3. Parse and validate response
4. Return formatted questions (without correct answers)

### POST /api/assessment/start
Start a new assessment session.

**Request:**
```json
{
  "role_name": "Full Stack Developer"
}
```

**Response:**
```json
{
  "success": true,
  "assessment_id": "uuid",
  "total_questions": 30,
  "time_limit": 1800,
  "started_at": "2025-12-24T10:00:00Z"
}
```

### POST /api/assessment/submit
Submit assessment answers and get results.

**Request:**
```json
{
  "assessment_id": "uuid",
  "answers": [
    {
      "question_id": "q1",
      "user_answer": "A",
      "time_taken": 45
    },
    {
      "question_id": "q2",
      "user_answer": "function binarySearch(arr, target) { ... }",
      "time_taken": 180
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "results": {
    "overall_score": 785,
    "accuracy_percentage": 78.5,
    "time_taken": 1650,
    "breakdown": {
      "basic": { "correct": 8, "total": 10, "score": 80 },
      "intermediate": { "correct": 7, "total": 10, "score": 70 },
      "advanced": { "correct": 6, "total": 10, "score": 60 }
    },
    "category_scores": {
      "coding_score": 667,
      "aptitude_score": 600,
      "interview_score": 490
    },
    "skill_gaps": [
      "advanced_concepts",
      "system_design"
    ],
    "recommendations": [
      "Focus on advanced JavaScript concepts",
      "Practice system design problems",
      "Improve algorithm efficiency"
    ]
  }
}
```

**Workflow:**
1. Validate assessment ownership
2. Evaluate each answer
3. Calculate weighted score
4. Generate skill gap analysis
5. Save results to database
6. Return comprehensive results

### GET /api/assessment/history
Get user's assessment history.

**Response:**
```json
{
  "success": true,
  "assessments": [
    {
      "id": "uuid",
      "role_name": "Full Stack Developer",
      "score": 785,
      "completed_at": "2025-12-24T10:30:00Z",
      "status": "completed"
    }
  ]
}
```

---

## 🎓 Learning Platform APIs

### GET /api/courses
Get available courses.

**Query Parameters:**
- `role` (string): Filter by job role
- `skill` (string): Filter by skill
- `page` (number): Pagination
- `limit` (number): Results per page

**Response:**
```json
{
  "success": true,
  "courses": [
    {
      "id": "uuid",
      "title": "React Fundamentals",
      "description": "Learn React from basics to advanced",
      "difficulty": "intermediate",
      "estimated_hours": 20,
      "chapters_count": 15,
      "enrolled_count": 1250,
      "rating": 4.8,
      "ai_generated": true,
      "created_at": "2025-12-20T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "pages": 5
  }
}
```

### POST /api/courses/generate
Generate AI-powered course.

**Request:**
```json
{
  "topic": "Machine Learning with Python",
  "difficulty": "intermediate",
  "prerequisites": ["Python Basics", "Statistics"],
  "estimated_hours": 40
}
```

**Workflow:**
1. Validate topic and parameters
2. Call Groq AI for course outline
3. Generate detailed chapters
4. Create quizzes for each chapter
5. Save to database
6. Return course structure

### POST /api/courses/:courseId/enroll
Enroll in a course.

**Response:**
```json
{
  "success": true,
  "enrollment_id": "uuid",
  "progress": {
    "completed_chapters": 0,
    "total_chapters": 15,
    "percentage": 0
  }
}
```

### GET /api/courses/:courseId/chapters
Get course chapters.

**Response:**
```json
{
  "success": true,
  "chapters": [
    {
      "id": "uuid",
      "title": "Introduction to React",
      "content": "AI-generated chapter content...",
      "order": 1,
      "estimated_time": 120,
      "completed": false,
      "quiz_available": true
    }
  ]
}
```

### PUT /api/courses/:courseId/progress
Update learning progress.

**Request:**
```json
{
  "chapter_id": "uuid",
  "completed": true,
  "time_spent": 95
}
```

---

## 💼 Career Tools APIs

### POST /api/resume/generate
Generate AI-powered resume.

**Request:**
```json
{
  "template_id": "modern",
  "job_description": "Optional job posting text",
  "include_projects": true,
  "include_assessment_scores": true
}
```

**Response:**
```json
{
  "success": true,
  "resume": {
    "id": "uuid",
    "title": "John Doe - Full Stack Developer Resume",
    "content": {
      "personal_info": {...},
      "experience": [...],
      "skills": [...],
      "projects": [...]
    },
    "pdf_url": "https://cloudinary.com/resume.pdf",
    "latex_source": "LaTeX source code...",
    "ats_score": 85,
    "created_at": "2025-12-24T11:00:00Z"
  }
}
```

**Workflow:**
1. Fetch user profile and assessment data
2. Analyze job description (if provided)
3. Call Groq AI for content generation
4. Optimize for ATS compatibility
5. Compile LaTeX to PDF
6. Upload to Cloudinary
7. Save to database

### POST /api/cover-letter/generate
Generate personalized cover letter.

**Request:**
```json
{
  "job_posting": "Job description text...",
  "company_name": "Tech Corp",
  "job_title": "Senior Developer",
  "tone": "professional"
}
```

**Response:**
```json
{
  "success": true,
  "letter": {
    "id": "uuid",
    "content": "Generated letter content...",
    "pdf_url": "https://cloudinary.com/letter.pdf",
    "word_count": 350,
    "tone_analysis": "professional",
    "created_at": "2025-12-24T11:15:00Z"
  }
}
```

### POST /api/portfolio/generate
Generate portfolio content suggestions.

**Request:**
```json
{
  "project_ideas": ["E-commerce Platform", "Task Manager"],
  "tech_stack": ["React", "Node.js", "MongoDB"],
  "experience_level": "intermediate"
}
```

### POST /api/project-ideas/generate
Generate project ideas using AI.

**Request:**
```json
{
  "interests": ["Web Development", "AI/ML"],
  "tech_stack": ["React", "Python", "TensorFlow"],
  "difficulty": "intermediate",
  "time_commitment": "3-6 months"
}
```

**Response:**
```json
{
  "success": true,
  "ideas": [
    {
      "title": "AI-Powered Code Review Tool",
      "description": "Build a tool that uses ML to review code quality...",
      "tech_stack": ["React", "Python", "OpenAI API"],
      "difficulty": "advanced",
      "estimated_time": "4 months",
      "learning_outcomes": [...],
      "resources": [...],
      "github_template": "https://github.com/..."
    }
  ]
}
```

---

## 💻 Coding Practice APIs

### POST /api/code/execute
Execute code in sandbox environment.

**Request:**
```json
{
  "language": "javascript",
  "code": "function add(a, b) { return a + b; }",
  "test_cases": [
    {
      "input": "[5, 3]",
      "expected_output": "8"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "execution_result": {
    "passed": true,
    "test_results": [
      {
        "input": "[5, 3]",
        "expected": "8",
        "actual": "8",
        "passed": true,
        "execution_time": 0.002
      }
    ],
    "overall_time": 0.015,
    "memory_used": "8.5 MB"
  }
}
```

**Workflow:**
1. Validate code and language
2. Set up VM2 sandbox environment
3. Execute code against test cases
4. Monitor time and memory limits
5. Return detailed results

### GET /api/code/problems
Get coding problems.

**Query Parameters:**
- `difficulty` (string): basic, intermediate, advanced
- `topic` (string): algorithms, data-structures, etc.
- `limit` (number): Number of problems

### POST /api/competitions/:competitionId/join
Join a coding competition.

**Response:**
```json
{
  "success": true,
  "competition": {
    "id": "uuid",
    "title": "Weekly Algorithm Challenge",
    "start_time": "2025-12-24T18:00:00Z",
    "end_time": "2025-12-24T20:00:00Z",
    "problems": [...],
    "leaderboard": [...]
  }
}
```

---

## 👨‍🏫 TPO Management APIs

### GET /api/tpo/students
Get students under TPO's college.

**Query Parameters:**
- `page` (number): Pagination
- `search` (string): Search by name/roll
- `assessment_status` (string): completed, pending

**Response:**
```json
{
  "success": true,
  "students": [
    {
      "id": "uuid",
      "name": "John Doe",
      "roll_number": "CS2021001",
      "email": "john@college.edu",
      "assessment_score": 785,
      "assessment_completed": true,
      "courses_enrolled": 3,
      "last_active": "2025-12-23T15:30:00Z"
    }
  ],
  "analytics": {
    "total_students": 450,
    "assessed_students": 380,
    "average_score": 742,
    "placement_ready": 285
  }
}
```

### GET /api/tpo/analytics
Get college-wide analytics.

**Response:**
```json
{
  "success": true,
  "analytics": {
    "score_distribution": {
      "excellent": 45,  // 900-1000
      "good": 120,      // 700-899
      "average": 150,   // 500-699
      "needs_improvement": 65  // 0-499
    },
    "skill_gaps": [
      { "skill": "System Design", "count": 89 },
      { "skill": "Advanced Algorithms", "count": 67 }
    ],
    "department_wise": [...],
    "placement_trends": [...]
  }
}
```

### POST /api/tpo/reports/generate
Generate placement reports.

**Request:**
```json
{
  "report_type": "department_wise",
  "date_range": {
    "start": "2025-01-01",
    "end": "2025-12-31"
  },
  "format": "pdf"
}
```

---

## 🔧 System Administration APIs

### GET /api/admin/users
Get all users (admin only).

**Query Parameters:**
- `role` (string): Filter by user role
- `status` (string): active, inactive
- `college` (string): Filter by college

### PUT /api/admin/users/:userId
Update user account (admin only).

**Request:**
```json
{
  "status": "active",
  "role": "tpo",
  "college_override": "New College Name"
}
```

### GET /api/admin/analytics
Get system-wide analytics.

**Response:**
```json
{
  "success": true,
  "analytics": {
    "total_users": 15420,
    "active_users": 8920,
    "total_assessments": 12450,
    "average_score": 735,
    "system_health": {
      "api_response_time": 245,
      "database_connections": 45,
      "error_rate": 0.02
    },
    "ai_usage": {
      "groq_requests": 45620,
      "gemini_requests": 12890,
      "average_response_time": 2.3
    }
  }
}
```

### POST /api/admin/system/maintenance
Perform system maintenance tasks.

**Request:**
```json
{
  "action": "cache_clear",
  "scope": "assessment_cache"
}
```

---

## 📊 Real-time APIs (WebSocket)

### Competition Updates
```javascript
// Connect to competition namespace
const socket = io('/competition');

// Join competition
socket.emit('join_competition', { competition_id: 'uuid' });

// Listen for leaderboard updates
socket.on('leaderboard_update', (data) => {
  console.log('New leaderboard:', data.leaderboard);
});

// Listen for competition events
socket.on('competition_started', (data) => {
  console.log('Competition started!');
});
```

### Live Coding Sessions
```javascript
// Connect to coding namespace
const socket = io('/coding');

// Join coding session
socket.emit('join_session', { session_id: 'uuid' });

// Send code changes
socket.emit('code_change', {
  session_id: 'uuid',
  code: 'new code here',
  cursor_position: { line: 5, column: 10 }
});

// Receive peer changes
socket.on('peer_code_change', (data) => {
  // Update editor with peer changes
});
```

---

## 🚨 Error Handling

All APIs return consistent error responses:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "reason": "Invalid email format"
    }
  }
}
```

### Common Error Codes
- `VALIDATION_ERROR`: Input validation failed
- `AUTHENTICATION_ERROR`: Invalid or missing token
- `AUTHORIZATION_ERROR`: Insufficient permissions
- `NOT_FOUND_ERROR`: Resource not found
- `RATE_LIMIT_ERROR`: Too many requests
- `EXTERNAL_SERVICE_ERROR`: AI service failure
- `DATABASE_ERROR`: Database operation failed

---

## 📈 Rate Limiting

API endpoints have different rate limits:

- **Authentication**: 5 requests/minute (unauthenticated)
- **Assessment**: 10 requests/minute
- **Learning**: 30 requests/minute
- **Career Tools**: 20 requests/minute
- **File Uploads**: 10 requests/minute

Rate limit headers are included in responses:
```
X-RateLimit-Limit: 30
X-RateLimit-Remaining: 29
X-RateLimit-Reset: 1640995200
```

---

## 🔄 Webhook Endpoints

### POST /api/webhooks/supabase
Handle Supabase database changes.

### POST /api/webhooks/stripe
Handle payment events (future feature).

---

**API Version**: 1.0.0
**Last Updated**: December 24, 2025
**Base URL**: https://api.kalki-platform.com
**Rate Limit**: Varies by endpoint
**Authentication**: JWT Bearer tokens