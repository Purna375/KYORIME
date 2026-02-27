# Design & Architecture

## 1. System Architecture Overview

### 1.1 High-Level Architecture

Kyorime follows a **3-tier Client-Server Architecture** with microservices principles:

```
┌──────────────────────────────────────────────────────────────────┐
│                        PRESENTATION TIER                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Student    │  │     TPO      │  │    Admin     │          │
│  │   Portal     │  │   Portal     │  │    Panel     │          │
│  │ (Next.js 15) │  │ (Next.js 16) │  │ (Next.js 16) │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼──────────────────┼──────────────────┼──────────────────┘
          │                  │                  │
          └──────────────────┴──────────────────┘
                             │
          ┌───────────── HTTP/HTTPS ─────────────┐
          │                  │                   │
┌─────────▼──────────────────▼───────────────────▼─────────────────┐
│                       APPLICATION TIER                            │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │          Express.js Backend Server (Node.js)               │  │
│  │  ┌─────────────────────────────────────────────────────┐   │  │
│  │  │  Controllers (22 modules)                           │   │  │
│  │  │  • Auth • Job Readiness • AI Learning • Coding      │   │  │
│  │  │  • Interview • Career Tools • Competition           │   │  │
│  │  └─────────────────┬───────────────────────────────────┘   │  │
│  │  ┌─────────────────▼───────────────────────────────────┐   │  │
│  │  │  Services (11 modules)                              │   │  │
│  │  │  • AI Service • Email • PDF Gen • WebSocket         │   │  │
│  │  └─────────────────┬───────────────────────────────────┘   │  │
│  │  ┌─────────────────▼───────────────────────────────────┐   │  │
│  │  │  Middleware                                          │   │  │
│  │  │  • Auth • CORS • Rate Limit • Error Handler         │   │  │
│  │  └──────────────────────────────────────────────────────┘   │  │
│  └────────────────────────────────────────────────────────────┘  │
└───────────────────────────┬───────────────────────────────────────┘
                            │
┌───────────────────────────▼───────────────────────────────────────┐
│                         DATA TIER                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │  PostgreSQL  │  │    Convex    │  │    Redis     │           │
│  │  (Supabase)  │  │  (Real-time) │  │   (Cache)    │           │
│  │  Primary DB  │  │   Database   │  │   Sessions   │           │
│  └──────────────┘  └──────────────┘  └──────────────┘           │
└───────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────┐
│                     EXTERNAL SERVICES                             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐             │
│  │  Groq   │  │ Gemini  │  │ Judge0  │  │Cloudinary│             │
│  │   AI    │  │   AI    │  │  Code   │  │  CDN &   │             │
│  │         │  │         │  │  Exec   │  │ Storage  │             │
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘             │
└───────────────────────────────────────────────────────────────────┘
```

---

### 1.2 Architecture Patterns

| Pattern | Application | Benefits |
|---------|-------------|----------|
| **MVC (Model-View-Controller)** | Backend structure | Separation of concerns |
| **Microservices-like Services** | Business logic modules | Modularity, independent scaling |
| **Repository Pattern** | Database access | Abstraction, testability |
| **Factory Pattern** | AI service selection | Flexibility, extensibility |
| **Observer Pattern** | WebSocket events | Real-time updates |
| **Singleton Pattern** | Database connection | Resource efficiency |

---

## 2. Detailed Module Design

### 2.1 Authentication Module

#### **2.1.1 Architecture**

```
┌────────────────────────────────────────────────────────┐
│              Authentication Flow                        │
└────────────────────────────────────────────────────────┘

Client                  Backend                  Supabase
  │                       │                         │
  │  1. SignUp Request    │                         │
  ├──────────────────────►│                         │
  │                       │  2. Create Supabase     │
  │                       │     User                │
  │                       ├────────────────────────►│
  │                       │                         │
  │                       │◄────────────────────────┤
  │                       │  3. User Created        │
  │                       │                         │
  │                       │  4. Send Email          │
  │                       │     Verification        │
  │                       ├────────────────────────►│
  │                       │                         │
  │  5. JWT Token         │                         │
  │◄──────────────────────┤                         │
  │                       │                         │
  │  6. Verify Email Link │                         │
  ├───────────────────────┴────────────────────────►│
  │                                                  │
  │  7. Email Confirmed                              │
  │◄─────────────────────────────────────────────────┤
  │                                                  │
  │  8. API Request + JWT │                         │
  ├──────────────────────►│                         │
  │                       │  9. Verify JWT          │
  │                       ├────────────────────────►│
  │                       │                         │
  │                       │◄────────────────────────┤
  │                       │  10. User Valid         │
  │                       │                         │
  │  11. Protected Data   │                         │
  │◄──────────────────────┤                         │
```

#### **2.1.2 Database Schema**

```sql
-- users table (Supabase Auth managed)
CREATE TABLE auth.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  encrypted_password VARCHAR(255),
  email_confirmed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- user_profiles table (Custom)
CREATE TABLE public.user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name VARCHAR(255) NOT NULL,
  college_name VARCHAR(255),
  roll_number VARCHAR(50),
  branch VARCHAR(100),
  year INTEGER CHECK (year BETWEEN 1 AND 4),
  current_role VARCHAR(20) DEFAULT 'student',
  profile_completed BOOLEAN DEFAULT FALSE,
  job_readiness_score INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_role CHECK (current_role IN ('student', 'tpo', 'admin'))
);

-- user_roles table (Multi-role support)
CREATE TABLE public.user_roles (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL,
  assigned_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(user_id, role)
);

-- sessions table (Custom JWT tracking)
CREATE TABLE public.user_sessions (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  refresh_token VARCHAR(500),
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  last_used_at TIMESTAMP DEFAULT NOW(),
  ip_address INET,
  user_agent TEXT
);
```

#### **2.1.3 Security Implementation**

**Password Hashing**:
```javascript
const bcrypt = require('bcrypt');
const SALT_ROUNDS = 12;

async function hashPassword(password) {
  return await bcrypt.hash(password, SALT_ROUNDS);
}

async function verifyPassword(password, hash) {
  return await bcrypt.compare(password, hash);
}
```

**JWT Token Generation**:
```javascript
const jwt = require('jsonwebtoken');

function generateAccessToken(user) {
  return jwt.sign(
    { 
      userId: user.id, 
      email: user.email,
      role: user.current_role 
    },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
}
```

---

### 2.2 Job Readiness Assessment Module

#### **2.2.1 Component Diagram**

```
┌───────────────────────────────────────────────────────────┐
│           Job Readiness Assessment System                 │
└───────────────────────────────────────────────────────────┘

┌─────────────────────┐
│  Question Generator │
│     (Groq AI)       │
└──────────┬──────────┘
           │ Generates 30 MCQs
           │
           ▼
┌──────────────────────┐      ┌───────────────────────┐
│  Assessment Manager  │─────►│  Assessment Timer     │
└──────────┬───────────┘      └───────────────────────┘
           │                     30-minute countdown
           │
           ├───────► Auto-save answers every 30s
           │
           ▼
┌──────────────────────┐
│  Scoring Engine      │
└──────────┬───────────┘
           │
           │ Weighted Algorithm
           │
           ▼
┌──────────────────────┐      ┌───────────────────────┐
│  Skill Gap Analyzer  │─────►│  Recommendation AI    │
│    (AI-powered)      │      │   (Gemini 2.0)        │
└──────────────────────┘      └───────────────────────┘
```

#### **2.2.2 Scoring Algorithm**

```javascript
function calculateAssessmentScore(answers, questions) {
  let basicScore = 0, basicTotal = 0;
  let intermediateScore = 0, intermediateTotal = 0;
  let advancedScore = 0, advancedTotal = 0;

  answers.forEach((answer, index) => {
    const question = questions[index];
    const isCorrect = answer === question.correct_answer;
    
    switch (question.difficulty) {
      case 'basic':
        if (isCorrect) basicScore += 1;
        basicTotal += 1;
        break;
      case 'intermediate':
        if (isCorrect) intermediateScore += 2;
        intermediateTotal += 2;
        break;
      case 'advanced':
        if (isCorrect) advancedScore += 3;
        advancedTotal += 3;
        break;
    }
  });

  // Calculate percentage for each level
  const basicPercent = basicTotal > 0 ? (basicScore / basicTotal) : 0;
  const intermediatePercent = intermediateTotal > 0 ? (intermediateScore / intermediateTotal) : 0;
  const advancedPercent = advancedTotal > 0 ? (advancedScore / advancedTotal) : 0;

  // Weighted overall score
  const overallScore = (basicPercent * 0.3) + 
                       (intermediatePercent * 0.4) + 
                       (advancedPercent * 0.3);

  // Normalize to 0-1000 scale
  return Math.round(overallScore * 1000);
}
```

#### **2.2.3 Database Schema**

```sql
-- user_assessments table
CREATE TABLE public.user_assessments (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id INTEGER REFERENCES job_roles(id),
  status VARCHAR(20) DEFAULT 'not_started',
  questions JSONB NOT NULL,  -- Array of 30 questions
  user_answers JSONB DEFAULT '[]',
  started_at TIMESTAMP,
  submitted_at TIMESTAMP,
  total_score INTEGER,
  basic_score INTEGER,
  intermediate_score INTEGER,
  advanced_score INTEGER,
  created_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_status CHECK (status IN ('not_started', 'in_progress', 'submitted', 'completed', 'expired'))
);

-- assessment_skill_gaps table
CREATE TABLE public.assessment_skill_gaps (
  id SERIAL PRIMARY KEY,
  assessment_id INTEGER REFERENCES user_assessments(id) ON DELETE CASCADE,
  skill_name VARCHAR(100),
  proficiency_level VARCHAR(20),  -- weak, moderate, strong
  questions_correct INTEGER,
  questions_total INTEGER,
  recommendation TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- job_readiness_scores table (Historical tracking)
CREATE TABLE public.job_readiness_scores (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  assessment_id INTEGER REFERENCES user_assessments(id),
  score INTEGER NOT NULL,
  role_name VARCHAR(100),
  recorded_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_score (user_id, recorded_at DESC)
);
```

---

### 2.3 AI Learning Center Module

#### **2.3.1 System Flow**

```
┌──────────────────────────────────────────────────────────────┐
│               AI Course Generation Flow                      │
└──────────────────────────────────────────────────────────────┘

1. User Input
   ├─► Topic: "Machine Learning"
   ├─► Difficulty: "Intermediate"
   ├─► Chapters: 5
   └─► Include Videos: Yes

2. PHASE 1: Course Layout Generation (Groq AI)
   ├─► Prompt: "Generate course structure"
   └─► Output:
       {
         "courseName": "Introduction to Machine Learning",
         "description": "...",
         "chapters": [
           {
             "chapterNumber": 1,
             "chapterName": "ML Fundamentals",
             "topics": ["Supervised Learning", "Unsupervised Learning"],
             "duration": "2 hours"
           },
           ...
         ]
       }

3. PHASE 2: Chapter Content Generation (Groq AI - Parallel)
   ├─► For Each Chapter:
   │   ├─► Prompt: "Generate detailed content for [chapter]"
   │   └─► Output: 300-500 word Markdown content
   └─► All chapters generated in parallel

4. PHASE 3: Video Integration (YouTube API)
   ├─► Search Query: "[topic] + [chapter name] tutorial"
   ├─► Filters: Duration > 10 min, HD quality
   └─► Fetch top 3 results with:
       ├─► Video ID
       ├─► Title  
       ├─► Thumbnail
       └─► Channel name

5. Store Course in Database
   └─► Status: Published
```

#### **2.3.2 AI Prompt Engineering**

**Course Layout Prompt**:
```javascript
const generateCourseLayoutPrompt = (topic, difficulty, chapters) => {
  return `You are an expert curriculum designer. Create a comprehensive ${difficulty} level course on "${topic}" with exactly ${chapters} chapters.

For each chapter, provide:
1. Chapter number (1 to ${chapters})
2. Chapter name (clear and descriptive)
3. Array of 3-5 specific topics to cover
4. Estimated duration to complete

Output ONLY valid JSON in this exact format:
{
  "courseName": "Course Title",
  "description": "2-3 sentence overview",
  "chapters": [
    {
      "chapterNumber": 1,
      "chapterName": "Chapter Title",
      "topics": ["Topic 1", "Topic 2", "Topic 3"],
      "duration": "2 hours"
    }
  ]
}`;
};
```

**Chapter Content Prompt**:
```javascript
const generateChapterContentPrompt = (courseName, chapter) => {
  return `Write detailed educational content for this chapter:

Course: ${courseName}
Chapter ${chapter.chapterNumber}: ${chapter.chapterName}
Topics: ${chapter.topics.join(', ')}

Requirements:
- 300-500 words
- Use Markdown formatting
- Include code examples where relevant
- Add key takeaways at the end
- Write in clear, student-friendly language

Output ONLY the Markdown content (no JSON, no extra text).`;
};
```

#### **2.3.3 Database Schema**

```sql
-- courses table
CREATE TABLE public.courses (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  course_name VARCHAR(255) NOT NULL,
  description TEXT,
  topic VARCHAR(100),
  difficulty VARCHAR(20),
  total_chapters INTEGER,
  include_videos BOOLEAN DEFAULT TRUE,
  status VARCHAR(20) DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_difficulty CHECK (difficulty IN ('beginner', 'intermediate', 'advanced'))
);

-- course_chapters table
CREATE TABLE public.course_chapters (
  id SERIAL PRIMARY KEY,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  chapter_number INTEGER NOT NULL,
  chapter_name VARCHAR(255) NOT NULL,
  topics TEXT[],
  content TEXT,  -- Markdown content
  duration VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(course_id, chapter_number)
);

-- chapter_videos table
CREATE TABLE public.chapter_videos (
  id SERIAL PRIMARY KEY,
  chapter_id INTEGER REFERENCES course_chapters(id) ON DELETE CASCADE,
  video_id VARCHAR(50) NOT NULL,  -- YouTube video ID
  title VARCHAR(255),
  thumbnail_url VARCHAR(500),
  channel_name VARCHAR(255),
  video_position INTEGER DEFAULT 1,
  
  UNIQUE(chapter_id, video_id)
);

-- user_course_progress table
CREATE TABLE public.user_course_progress (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id INTEGER REFERENCES courses(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMP DEFAULT NOW(),
  last_accessed_at TIMESTAMP DEFAULT NOW(),
  completed_chapters INTEGER[] DEFAULT '{}',
  completion_percentage INTEGER DEFAULT 0,
  
  UNIQUE(user_id, course_id)
);
```

---

### 2.4 Coding Practice Module

#### **2.4.1 Architecture**

```
┌───────────────────────────────────────────────────────────────┐
│            Coding Practice System Architecture                │
└───────────────────────────────────────────────────────────────┘

┌─────────────────────┐
│   Problem Generator │
│      (Groq AI)      │
└──────────┬──────────┘
           │ Generates:
           │ • Problem description
           │ • Test cases (6 total)
           │ • Starter code (5 languages)
           ▼
┌─────────────────────┐      ┌─────────────────────┐
│   Monaco Editor     │─────►│   Syntax Validator  │
│   (Code Input)      │      │   (Client-side)     │
└──────────┬──────────┘      └─────────────────────┘
           │ Submit Code
           ▼
┌─────────────────────┐
│   Judge0 API        │
│   (Sandboxed Exec)  │
└──────────┬──────────┘
           │ Execution Results
           │ (pass/fail per test)
           ▼
┌─────────────────────┐      ┌─────────────────────┐
│   Scoring Engine    │─────►│   AI Feedback Gen   │
│   (Rule-based)      │      │   (Gemini AI)       │
└──────────┬──────────┘      └─────────────────────┘
           │ Final Score
           │ + Feedback
           ▼
┌─────────────────────┐
│   Leaderboard       │
│   (Real-time)       │
└─────────────────────┘
```

#### **2.4.2 Code Execution Flow**

```javascript
/**
 * Submit code to Judge0 for execution
 */
async function executeCode(submissionData) {
  const { code, language_id, problemId } = submissionData;
  
  // 1. Fetch test cases for problem
  const testCases = await getTestCases(problemId);
  
  // 2. Execute against each test case
  const results = [];
  
  for (const testCase of testCases) {
    // Create Judge0 submission
    const submission = await fetch('https://judge0-ce.p.rapidapi.com/submissions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-RapidAPI-Key': process.env.JUDGE0_API_KEY
      },
      body: JSON.stringify({
        source_code: code,
        language_id,
        stdin: testCase.input,
        expected_output: testCase.expected_output,
        cpu_time_limit: 2,  // 2 seconds
        memory_limit: 256000  // 256 MB
      })
    });
    
    const { token } = await submission.json();
    
    // 3. Poll for result
    let result = await pollSubmissionResult(token);
    
    results.push({
      testCaseId: testCase.id,
      status: result.status.description,
      passed: result.stdout?.trim() === testCase.expected_output.trim(),
      time: result.time,
      memory: result.memory,
      stderr: result.stderr
    });
  }
  
  // 4. Calculate score
  const score = calculateScore(results);
  
  // 5. Generate AI feedback
  const feedback = await generateFeedback(code, results);
  
  return { results, score, feedback };
}
```

#### **2.4.3 Scoring Algorithm**

```javascript
function calculateScore(testResults) {
  const totalTests = testResults.length;
  const passedTests = testResults.filter(r => r.passed).length;
  
  // Test case score (70% weight)
  const testScore = (passedTests / totalTests) * 70;
  
  // Time efficiency score (15% weight)
  const avgTime = testResults.reduce((sum, r) => sum + (r.time || 0), 0) / totalTests;
  const maxTime = 2.0;  // 2 seconds
  const timeScore = Math.max(0, (1 - avgTime / maxTime)) * 15;
  
  // Memory efficiency score (15% weight)
  const avgMemory = testResults.reduce((sum, r) => sum + (r.memory || 0), 0) / totalTests;
  const maxMemory = 256000;  // 256 MB
  const memoryScore = Math.max(0, (1 - avgMemory / maxMemory)) * 15;
  
  return Math.round(testScore + timeScore + memoryScore);
}
```

#### **2.4.4 Database Schema**

```sql
-- coding_problems table
CREATE TABLE public.coding_problems (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  difficulty VARCHAR(20) NOT NULL,
  role VARCHAR(100),
  input_format TEXT,
  output_format TEXT,
  constraints TEXT,
  sample_input TEXT,
  sample_output TEXT,
  explanation TEXT,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_difficulty CHECK (difficulty IN ('easy', 'medium', 'hard'))
);

-- coding_test_cases table
CREATE TABLE public.coding_test_cases (
  id SERIAL PRIMARY KEY,
  problem_id INTEGER REFERENCES coding_problems(id) ON DELETE CASCADE,
  test_case_type VARCHAR(20) NOT NULL,  -- sample, public, private
  input TEXT NOT NULL,
  expected_output TEXT NOT NULL,
  is_hidden BOOLEAN DEFAULT FALSE,
  weight INTEGER DEFAULT 1,
  
  CONSTRAINT valid_type CHECK (test_case_type IN ('sample', 'public', 'private'))
);

-- coding_starter_code table
CREATE TABLE public.coding_starter_code (
  id SERIAL PRIMARY KEY,
  problem_id INTEGER REFERENCES coding_problems(id) ON DELETE CASCADE,
  language VARCHAR(50) NOT NULL,
  language_id INTEGER NOT NULL,  -- Judge0 language ID
  starter_code TEXT NOT NULL,
  
  UNIQUE(problem_id, language)
);

-- coding_submissions table
CREATE TABLE public.coding_submissions (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  problem_id INTEGER REFERENCES coding_problems(id) ON DELETE CASCADE,
  language VARCHAR(50),
  code TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending',
  score INTEGER,
  test_results JSONB,
  execution_time FLOAT,
  memory_used INTEGER,
  ai_feedback TEXT,
  submitted_at TIMESTAMP DEFAULT NOW(),
  
  INDEX idx_user_problem (user_id, problem_id, submitted_at DESC)
);

-- coding_leaderboard (Materialized View)
CREATE MATERIALIZED VIEW public.coding_leaderboard AS
SELECT 
  u.id AS user_id,
  up.full_name,
  up.college_name,
  COUNT(DISTINCT CASE WHEN s.score >= 70 THEN s.problem_id END) AS problems_solved,
  AVG(s.score) AS avg_score,
  MAX(s.submitted_at) AS last_submission
FROM auth.users u
JOIN user_profiles up ON u.id = up.id
LEFT JOIN coding_submissions s ON u.id = s.user_id
GROUP BY u.id, up.full_name, up.college_name
ORDER BY problems_solved DESC, avg_score DESC;
```

---

### 2.5 Mock Interview Module

#### **2.5.1 Real-Time Interview Architecture**

```
┌──────────────────────────────────────────────────────────────┐
│              Real-Time Mock Interview System                 │
└──────────────────────────────────────────────────────────────┘

Client (Browser)                Backend Server              External APIs
     │                               │                           │
     │  1. Upload Resume             │                           │
     ├──────────────────────────────►│                           │
     │                               │  2. Parse Resume          │
     │                               │    (pdf-parse)            │
     │                               │                           │
     │                               │  3. Generate Questions    │
     │                               ├──────────────────────────►│
     │                               │    (Groq AI)              │
     │                               │◄──────────────────────────┤
     │                               │  4. Questions Generated   │
     │                               │                           │
     │  5. Start Interview           │                           │
     │    (WebSocket Connect)        │                           │
     ├──────────────────────────────►│                           │
     │                               │                           │
     │◄──────[WebSocket Channel]────►│                           │
     │                               │                           │
     │  6. Question Audio (TTS)      │  7. Text-to-Speech        │
     │◄──────────────────────────────┤──────────────────────────►│
     │                               │    (Google Cloud TTS)     │
     │                               │                           │
     │  8. User Audio Response       │                           │
     ├──────────────────────────────►│                           │
     │                               │  9. Speech-to-Text        │
     │                               ├──────────────────────────►│
     │                               │    (Whisper AI)           │
     │                               │◄──────────────────────────┤
     │                               │  10. Transcription        │
     │                               │                           │
     │                               │  11. Evaluate Response    │
     │                               ├──────────────────────────►│
     │                               │    (Gemini AI)            │
     │                               │◄──────────────────────────┤
     │                               │  12. Scores & Feedback    │
     │                               │                           │
     │  13. Next Question            │                           │
     │◄──────────────────────────────┤                           │
     │                               │                           │
     │  ... (Repeat for 8-10 Q's)    │                           │
     │                               │                           │
     │  14. Interview Complete       │                           │
     │     + Detailed Report         │                           │
     │◄──────────────────────────────┤                           │
```

#### **2.5.2 WebSocket Event Handlers**

```javascript
// Server-side (Socket.io)
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Event: Start interview
  socket.on('start-interview', async (data) => {
    const { userId, interviewId } = data;
    
    // Fetch interview questions
    const questions = await getInterviewQuestions(interviewId);
    
    // Send first question
    const firstQuestion = questions[0];
    const audioUrl = await textToSpeech(firstQuestion.question);
    
    socket.emit('question', {
      questionNumber: 1,
      questionText: firstQuestion.question,
      audioUrl,
      totalQuestions: questions.length
    });
  });

  // Event: Answer submitted
  socket.on('submit-answer', async (data) => {
    const { audioBlob, questionId, interviewId } = data;
    
    // 1. Transcribe audio
    const transcription = await speechToText(audioBlob);
    
    // 2. Evaluate answer
    const evaluation = await evaluateAnswer(questionId, transcription);
    
    // 3. Store response
    await saveInterviewResponse(interviewId, questionId, {
      audioUrl: await uploadAudio(audioBlob),
      transcription,
      ...evaluation
    });
    
    // 4. Send feedback
    socket.emit('answer-evaluation', {
      transcription,
      communicationScore: evaluation.communicationScore,
      technicalScore: evaluation.technicalScore,
      feedback: evaluation.feedback
    });
    
    // 5. Send next question (if available)
    const nextQuestion = await getNextQuestion(interviewId, questionId);
    if (nextQuestion) {
      const audioUrl = await textToSpeech(nextQuestion.question);
      socket.emit('question', {
        questionNumber: nextQuestion.number,
        questionText: nextQuestion.question,
        audioUrl
      });
    } else {
      // Interview complete - generate report
      const report = await generateInterviewReport(interviewId);
      socket.emit('interview-complete', report);
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});
```

#### **2.5.3 Database Schema**

```sql
-- mock_interviews table
CREATE TABLE public.mock_interviews (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role VARCHAR(100) NOT NULL,
  company_name VARCHAR(255),
  experience_level VARCHAR(20),
  resume_data JSONB,  -- Parsed resume content
  status VARCHAR(20) DEFAULT 'setup',
  total_questions INTEGER,
  questions_completed INTEGER DEFAULT 0,
  overall_score INTEGER,
  communication_score INTEGER,
  technical_score INTEGER,
  confidence_score INTEGER,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT valid_status CHECK (status IN ('setup', 'in_progress', 'paused', 'completed', 'abandoned'))
);

-- interview_questions table
CREATE TABLE public.interview_questions (
  id SERIAL PRIMARY KEY,
  interview_id INTEGER REFERENCES mock_interviews(id) ON DELETE CASCADE,
  question_number INTEGER NOT NULL,
  question_text TEXT NOT NULL,
  question_type VARCHAR(50),  -- technical, behavioral, situational
  difficulty VARCHAR(20),
  expected_keywords TEXT[],
  asked_at TIMESTAMP,
  
  UNIQUE(interview_id, question_number)
);

-- interview_responses table
CREATE TABLE public.interview_responses (
  id SERIAL PRIMARY KEY,
  interview_id INTEGER REFERENCES mock_interviews(id) ON DELETE CASCADE,
  question_id INTEGER REFERENCES interview_questions(id) ON DELETE CASCADE,
  audio_url VARCHAR(500),
  transcription TEXT,
  communication_score INTEGER,
  technical_score INTEGER,
  confidence_score INTEGER,
  keywords_matched TEXT[],
  feedback TEXT,
  response_duration INTEGER,  -- in seconds
  responded_at TIMESTAMP DEFAULT NOW()
);
```

---

### 2.6 Career Tools Suite

#### **2.6.1 Resume Builder Architecture**

```sql
-- user_resumes table
CREATE TABLE public.user_resumes (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  template_name VARCHAR(50) NOT NULL,
  resume_data JSONB NOT NULL,  -- Structured data
  pdf_url VARCHAR(500),
  ats_score INTEGER,
  is_primary BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

/*
resume_data structure:
{
  "personal": {
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+91-9876543210",
    "linkedinforecast": "linkedin.com/in/johndoe",
    "github": "github.com/johndoe",
    "portfolio": "johndoe.dev"
  },
  "education": [
    {
      "degree": "B.Tech in Computer Science",
      "institution": "XYZ University",
      "year": "2021-2025",
      "cgpa": "8.5"
    }
  ],
  "experience": [
    {
      "title": "Software Engineering Intern",
      "company": "ABC Corp",
      "duration": "Jun 2024 - Aug 2024",
      "description": ["Built REST APIs", "Improved performance by 30%"]
    }
  ],
  "projects": [...],
  "skills": {
    "languages": ["JavaScript", "Python"],
    "frameworks": ["React", "Node.js"],
    "tools": ["Git", "Docker"]
  },
  "certifications": [...]
}
*/
```

**LaTeX Template Example**:
```latex
\documentclass[11pt,a4paper]{article}
\usepackage[utf8]{inputenc}
\usepackage{geometry}
\geometry{a4paper, margin=0.5in}

\begin{document}

\begin{center}
  {\LARGE \textbf{<%= personal.name %>}} \\
  \vspace{2mm}
  <%= personal.email %> | <%= personal.phone %> \\
  <%= personal.linkedin %> | <%= personal.github %>
\end{center}

\section*{Education}
<% education.forEach(edu => { %>
  \textbf{<%= edu.degree %>} \\
  <%= edu.institution %> | <%= edu.year %> | CGPA: <%= edu.cgpa %>
  \vspace{2mm}
<% }); %>

\section*{Experience}
<% experience.forEach(exp => { %>
  \textbf{<%= exp.title %>} | <%= exp.company %> | <%= exp.duration %> \\
  \begin{itemize}
    <% exp.description.forEach(point => { %>
      \item <%= point %>
    <% }); %>
  \end{itemize}
<% }); %>

\end{document}
```

---

### 2.7 Admin Dashboard

#### **2.7.1 Analytics Queries**

```sql
-- User growth over time
SELECT 
  DATE_TRUNC('month', created_at) AS month,
  COUNT(*) AS new_users
FROM auth.users
WHERE created_at >= NOW() - INTERVAL '12 months'
GROUP BY month
ORDER BY month;

-- Assessment completion rate
SELECT 
  COUNT(*) FILTER (WHERE status = 'completed') AS completed,
  COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress,
  COUNT(*) FILTER (WHERE status = 'not_started') AS not_started,
  ROUND(
    (COUNT(*) FILTER (WHERE status = 'completed')::DECIMAL / COUNT(*)) * 100, 
    2
  ) AS completion_rate
FROM user_assessments
WHERE created_at >= NOW() - INTERVAL '30 days';

-- Top performing colleges
SELECT 
  up.college_name,
  COUNT(DISTINCT up.id) AS student_count,
  AVG(up.job_readiness_score) AS avg_readiness_score,
  COUNT(DISTINCT cs.user_id) AS active_coders
FROM user_profiles up
LEFT JOIN coding_submissions cs ON up.id = cs.user_id
WHERE up.college_name IS NOT NULL
GROUP BY up.college_name
ORDER BY avg_readiness_score DESC
LIMIT 10;
```

---

## 3. Database Design

### 3.1 Complete Entity-Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    Kyorime Database Schema                      │
└─────────────────────────────────────────────────────────────────┘

┌───────────────┐       ┌───────────────────┐       ┌──────────────┐
│   auth.users  │       │  user_profiles    │       │  user_roles  │
├───────────────┤       ├───────────────────┤       ├──────────────┤
│ id (PK)       │◄──────┤ id (PK, FK)       │       │ id (PK)      │
│ email         │ 1:1   │ full_name         │  M:N  │ user_id (FK) │
│ password      │       │ college_name      │◄─────►│ role         │
└───────┬───────┘       │ roll_number       │       └──────────────┘
        │ 1             │ year              │
        │               │ readiness_score   │
        │ M             └───────────────────┘
┌───────▼───────────────┐
│ user_assessments      │       ┌──────────────────┐
├───────────────────────┤       │  job_roles       │
│ id (PK)               │  M:1  ├──────────────────┤
│ user_id (FK)          │◄──────┤ id (PK)          │
│ role_id (FK)          │       │ role_name        │
│ status                │       │ category         │
│ questions (JSONB)     │       │ required_skills  │
│ total_score           │       └──────────────────┘
└───────┬───────────────┘
        │ 1
        │ M
┌───────▼────────────────┐
│ assessment_skill_gaps  │
├────────────────────────┤
│ id (PK)                │
│ assessment_id (FK)     │
│ skill_name             │
│ proficiency_level      │
│ recommendation         │
└────────────────────────┘

┌───────────────────┐
│   courses         │       ┌──────────────────────┐
├───────────────────┤  1:M  │  course_chapters     │
│ id (PK)           │◄──────┤ id (PK)              │
│ user_id (FK)      │       │ course_id (FK)       │
│ course_name       │       │ chapter_number       │
│ difficulty        │       │ content (Markdown)   │
│ total_chapters    │       └──────────┬───────────┘
└───────────────────┘              1   │
                                       │ M
                                ┌──────▼──────────────┐
                                │  chapter_videos     │
                                ├─────────────────────┤
                                │ id (PK)             │
                                │ chapter_id (FK)     │
                                │ video_id            │
                                │ title               │
                                └─────────────────────┘

┌───────────────────┐       ┌──────────────────────┐
│ coding_problems   │  1:M  │ coding_test_cases    │
├───────────────────┤◄──────┤ id (PK)              │
│ id (PK)           │       │ problem_id (FK)      │
│ title             │       │ test_case_type       │
│ description       │       │ input                │
│ difficulty        │       │ expected_output      │
│ constraints       │       │ is_hidden            │
└───────┬───────────┘       └──────────────────────┘
        │ 1
        │ M
┌───────▼────────────┐      ┌──────────────────────┐
│ coding_submissions │ M:M  │ coding_starter_code  │
├────────────────────┤      ├──────────────────────┤
│ id (PK)            │      │ id (PK)              │
│ user_id (FK)       │      │ problem_id (FK)      │
│ problem_id (FK)    │      │ language             │
│ code               │      │ starter_code         │
│ score              │      └──────────────────────┘
│ test_results       │
│ ai_feedback        │
└────────────────────┘

┌────────────────────┐       ┌─────────────────────────┐
│ mock_interviews    │  1:M  │  interview_questions    │
├────────────────────┤◄──────┤ id (PK)                 │
│ id (PK)            │       │ interview_id (FK)       │
│ user_id (FK)       │       │ question_text           │
│ role               │       │ question_type           │
│ status             │       └──────────┬──────────────┘
│ overall_score      │              1   │
└────────────────────┘                  │ 1
                                        │
                                ┌───────▼──────────────────┐
                                │  interview_responses     │
                                ├──────────────────────────┤
                                │ id (PK)                  │
                                │ question_id (FK)         │
                                │ audio_url                │
                                │ transcription            │
                                │ communication_score      │
                                │ technical_score          │
                                │ feedback                 │
                                └──────────────────────────┘
```

### 3.2 Indexing Strategy

```sql
-- Performance-critical indexes

-- User lookups
CREATE INDEX idx_users_email ON auth.users(email);
CREATE INDEX idx_user_profiles_college ON user_profiles(college_name);

-- Assessment queries
CREATE INDEX idx_assessments_user_status ON user_assessments(user_id, status);
CREATE INDEX idx_assessments_role ON user_assessments(role_id);

-- Coding platform
CREATE INDEX idx_submissions_user_problem ON coding_submissions(user_id, problem_id);
CREATE INDEX idx_submissions_score ON coding_submissions(score DESC);
CREATE INDEX idx_problems_difficulty ON coding_problems(difficulty);

-- Interview system
CREATE INDEX idx_interviews_user_status ON mock_interviews(user_id, status);
CREATE INDEX idx_interview_questions_interview ON interview_questions(interview_id);

-- Analytics (time-series)
CREATE INDEX idx_users_created ON auth.users(created_at DESC);
CREATE INDEX idx_submissions_created ON coding_submissions(submitted_at DESC);
```

---

## 4. API Design

### 4.1 RESTful API Endpoints

#### **Authentication APIs**

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/signup` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/logout` | Logout user | Yes |
| POST | `/api/auth/refresh-token` | Refresh access token | Yes |
| GET | `/api/auth/me` | Get current user | Yes |
| PUT | `/api/auth/update-profile` | Update user profile | Yes |
| POST | `/api/auth/forgot-password` | Request password reset | No |
| POST | `/api/auth/reset-password` | Reset password | No |

#### **Job Readiness APIs**

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/job-readiness/roles` | Get all job roles | Yes |
| POST | `/api/job-readiness/start` | Start assessment | Yes |
| GET | `/api/job-readiness/assessment/:id` | Get assessment details | Yes |
| PUT | `/api/job-readiness/assessment/:id/answer` | Submit answer | Yes |
| POST | `/api/job-readiness/assessment/:id/submit` | Submit assessment | Yes |
| GET | `/api/job-readiness/results/:id` | Get assessment results | Yes |
| GET | `/api/job-readiness/history` | Get user assessment history | Yes |

#### **AI Learning APIs**

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/courses/generate` | Generate AI course | Yes |
| GET | `/api/courses` | Get user courses | Yes |
| GET | `/api/courses/:id` | Get course details | Yes |
| POST | `/api/courses/:id/enroll` | Enroll in course | Yes |
| PUT | `/api/courses/:id/progress` | Update chapter progress | Yes |
| DELETE | `/api/courses/:id` | Delete course | Yes |

#### **Coding Practice APIs**

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/coding/generate-problem` | Generate AI problem | Yes |
| GET | `/api/coding/problems` | Get problems list | Yes |
| GET | `/api/coding/problems/:id` | Get problem details | Yes |
| POST | `/api/coding/submit` | Submit code | Yes |
| GET | `/api/coding/submissions/:id` | Get submission result | Yes |
| GET | `/api/coding/leaderboard` | Get leaderboard | Yes |
| GET | `/api/coding/user-stats` | Get user statistics | Yes |

#### **Mock Interview APIs**

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/interview/create` | Create interview session | Yes |
| POST | `/api/interview/:id/upload-resume` | Upload resume | Yes |
| GET | `/api/interview/:id` | Get interview details | Yes |
| GET | `/api/interview/:id/questions`` | Get interview questions | Yes |
| POST | `/api/interview/:id/start` | Start interview | Yes |
| GET | `/api/interview/:id/report` | Get interview report | Yes |
| GET | `/api/interview/history` | Get interview history | Yes |

---

### 4.2 API Request/Response Examples

**POST `/api/courses/generate`**

Request:
```json
{
  "topic": "Machine Learning",
  "difficulty": "intermediate",
  "numberOfChapters": 5,
  "includeVideo": true
}
```

Response (201 Created):
```json
{
  "success": true,
  "message": "Course generated successfully",
  "data": {
    "courseId": 142,
    "courseName": "Introduction to Machine Learning",
    "description": "Comprehensive guide to ML fundamentals and applications",
    "status": "published",
    "totalChapters": 5,
    "chapters": [
      {
        "chapterId": 712,
        "chapterNumber": 1,
        "chapterName": "ML Fundamentals",
        "topics": ["Supervised Learning", "Unsupervised Learning"],
        "duration": "2 hours",
        "content": "# ML Fundamentals\n\nMachine learning is...",
        "videos": [
          {
            "videoId": "X3paOmcrTjQ",
            "title": "Machine Learning Basics",
            "thumbnailUrl": "https://i.ytimg.com/vi/X3paOmcrTjQ/hqdefault.jpg",
            "channelName": "Codemade Easy"
          }
        ]
      }
    ],
    "createdAt": "20 25-01-15T10:30:00Z"
  }
}
```

---

## 5. Security Architecture

### 5.1 Security Layers

```
┌──────────────────────────────────────────────────────────┐
│                   Security Layers                        │
└──────────────────────────────────────────────────────────┘

Layer 1: Network Security
├─► Cloudflare DDoS Protection
├─► HTTPS/TLS 1.3 encryption
└─► Rate limiting (100 req/15 min)

Layer 2: Application Security
├─► JWT authentication (HS256)
├─► Role-based access control (RBAC)
├─► Input validation & sanitization
├─► SQL injection prevention (parameterized queries)
└─► XSS protection (content security policy)

Layer 3: Data Security
├─► Bcrypt password hashing (12 rounds)
├─► AES-256 encryption for sensitive data
├─► Supabase Row-Level Security
└─► Data anonymization for analytics

Layer 4: Code Execution Security
├─► Sandboxed execution (Judge0 VM)
├─► Resource limits (CPU, memory, network)
├─► Code analysis for malicious patterns
└─► Timeout enforcement

Layer 5: Monitoring & Auditing
├─► Error logging (Winston)
├─► Access logs
├─► Anomaly detection
└─► Regular security audits
```

---

### 5.2 Authentication Flow (Detailed)

```mermaid
sequenceDiagram
    participant User
    participant Client
    participant Backend
    participant Supabase
    participant Database

    User->>Client: Enter credentials
    Client->>Backend: POST /api/auth/login
    Backend->>Supabase: Verify credentials
    Supabase-->>Backend: User data
    Backend->>Backend: Generate JWT tokens
    Backend->>Database: Store refresh token
    Backend-->>Client: Access + Refresh tokens
    Client->>Client: Store in localStorage
    
    Note over Client,Backend: Protected API Call
    
    Client->>Backend: GET /api/courses (+ JWT)
    Backend->>Backend: Verify JWT signature
    Backend->>Backend: Check expiration
    Backend->>Backend: Extract user ID
    Backend->>Database: Fetch user data
    Database-->>Backend: User data
    Backend-->>Client: Protected resource
    
    Note over Client,Backend: Token Refresh
    
    Client->>Backend: POST /api/auth/refresh
    Backend->>Database: Verify refresh token
    Database-->>Backend: Valid token
    Backend->>Backend: Generate new access token
    Backend-->>Client: New access token
```

---

## 6. Deployment Architecture

### 6.1 Production Deployment

```
┌──────────────────────────────────────────────────────────────┐
│                   Production Environment                     │
└──────────────────────────────────────────────────────────────┘

┌───────────────┐
│   Cloudflare  │  (CDN + DDoS Protection)
└───────┬───────┘
        │
┌───────▼───────────────────────────────────────────────────────┐
│                     Vercel Edge Network                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │   Student    │  │     TPO      │  │    Admin     │        │
│  │   Next.js    │  │   Next.js    │  │   Next.js    │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
└────────────────────────────────┬───────────────────────────────┘
                                 │ API Calls
┌────────────────────────────────▼───────────────────────────────┐
│                     Railway.app                                │
│  ┌─────────────────────────────────────────────────────────┐  │
│  │     Node.js Backend (Express + Socket.io)               │  │
│  │     • Auto-scaling (2-10 instances)                     │  │
│  │     • 2 GB RAM per instance                             │  │
│  │     • Health checks every 30s                           │  │
│  └──────────────────┬──────────────────────────────────────┘  │
└─────────────────────┼─────────────────────────────────────────┘
                      │
      ┌───────────────┼───────────────┐
      │               │               │
┌─────▼─────┐  ┌──────▼──────┐  ┌────▼─────┐
│ Supabase  │  │   Convex    │  │  Redis   │
│ PostgreSQL│  │  Real-time  │  │  Cloud   │
│  Primary  │  │   Database  │  │  Cache   │
│    DB     │  │             │  │          │
└───────────┘  └─────────────┘  └──────────┘
```

---

### 6.2 CI/CD Pipeline

```
┌──────────────────────────────────────────────────────────────┐
│                     CI/CD Workflow                           │
└──────────────────────────────────────────────────────────────┘

1. Developer pushes code to GitHub
   │
   ▼
2. GitHub Actions triggered
   │
   ├──► Run ESLint
   ├──► Run Prettier
   ├──► Run unit tests
   └──► Build application
   │
   ▼
3. Tests passed?
   │
   ├──(No)──► Notify developer, block merge
   │
   ▼(Yes)
4. Merge to main branch
   │
   ▼
5. Vercel Auto-Deploy (Frontend)
   ├──► Build Next.js apps
   ├──► Deploy to edge network
   └──► Generate preview URL
   │
   ▼
6. Railway Auto-Deploy (Backend)
   ├──► Build Docker image
   ├──► Run health checks
   └──► Rolling deployment
   │
   ▼
7. Post-deployment checks
   ├──► API health endpoint
   ├──► Database connection
   └──► External API connectivity
   │
   ▼
8. Deployment complete
   └──► Slack notification
```

---

## 7. Performance Optimization

### 7.1 Optimization Strategies

| Area | Strategy | Impact |
|------|----------|--------|
| **Database** | Connection pooling (max 20 connections) | 40% faster queries |
| **Database** | Materialized views for leaderboards | 90% faster reads |
| **Database** | Indexing on frequently queried columns | 60% faster lookups |
| **Caching** | Redis for session data (1-hour TTL) | 80% reduced DB load |
| **Caching** | CDN for static assets (24-hour cache) | 70% faster page loads |
| **API** | Response compression (gzip) | 50% reduced bandwidth |
| **API** | API result pagination (50 per page) | 75% faster responses |
| **Frontend** | Code splitting (lazy loading) | 40% smaller initial bundle |
| **Frontend** | Image optimization (Next.js Image) | 60% faster image loads |
| **AI** | AI response caching (similar queries) | 95% cost reduction |

---

**Previous Section**: [← System Analysis](./04_System_Analysis.md)  
**Next Section**: [Implementation →](./06_Implementation.md)
