# Dynamic AI-Powered Job Readiness Assessment System

## Overview
This system uses **Groq AI** to generate 30 tailored assessment questions for any role the user enters. Questions include:
- **MCQ (Multiple Choice)** for basic, intermediate, and advanced levels
- **Coding challenges** with Monaco editor and built-in test cases

All assessments run in **full-screen mode**, similar to quiz apps, providing a real-time job readiness score.

---

## Features
✅ **Free-text role input** – Users enter their target role (e.g., "Data Engineer", "iOS Developer")  
✅ **AI-generated questions** – 30 questions (10 basic, 10 intermediate, 10 advanced) via Groq  
✅ **MCQ + Coding** – Mix of multiple choice and JavaScript coding problems  
✅ **Monaco Editor** – In-browser code editor with syntax highlighting  
✅ **Test case validation** – Coding answers evaluated using VM2 sandbox  
✅ **Full-screen mode** – Assessment UI supports full-screen for focused testing  
✅ **Real-time scoring** – Job readiness score (0-1000) calculated on submission  

---

## Backend Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

This installs:
- `openai` (for Groq client, OpenAI-compatible API)
- `vm2` (safe JavaScript code execution for coding questions)

### 2. Environment Variables
Add to `backend/.env`:

```env
# Groq AI API Key (get from https://console.groq.com)
GROQ_API_KEY=gsk_your_groq_api_key_here

# Existing Supabase keys
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. Database Migration
Run this SQL in Supabase SQL Editor to update schema:

```sql
-- Make question_id nullable for AI-generated questions
ALTER TABLE public.user_assessment_answers 
  ALTER COLUMN question_id DROP NOT NULL;

-- Drop unique constraint if exists
ALTER TABLE public.user_assessment_answers 
  DROP CONSTRAINT IF EXISTS user_assessment_answers_assessment_id_question_id_key;
```

### 4. Start Backend
```bash
npm run dev
```

Server runs on `https://kyorime.vercel.app`

---

## Frontend Setup

### 1. Install Dependencies
```bash
cd frontend1
npm install
```

Monaco editor (`@monaco-editor/react`) is already listed in `package.json`.

### 2. Environment Variables
Add to `frontend1/.env.local`:

```env
NEXT_PUBLIC_API_URL=https://kyorime.vercel.app/api
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Start Frontend
```bash
npm run dev
```

App runs on `https://kyorime-app.vercel.app`

---

## Usage Flow

### 1. **Profile Step**
- User fills personal info and college details
- College name + roll number locked after first save

### 2. **Role Selection**
- **Free-text input** for target role (e.g., "Machine Learning Engineer")
- Or select from suggested roles

### 3. **Assessment**
- Groq generates 30 questions dynamically
- Questions split: 10 basic, 10 intermediate, 10 advanced
- Types: MCQ + Coding (JavaScript)
- Full-screen mode available
- 30-minute timer

### 4. **Submission & Scoring**
- MCQ answers validated against `correct_answer`
- Coding answers run through VM2 with test cases
- Job readiness score calculated (0-1000)
- Results displayed with breakdown by difficulty

---

## API Endpoints

### Get Questions (Dynamic)
```
GET /api/assessment/questions?role=Data Scientist
Authorization: Bearer <token>
```

Returns 30 AI-generated questions.

### Start Assessment
```
POST /api/assessment/start
Authorization: Bearer <token>

{
  "role_name": "Full Stack Developer",
  "assessment_type": "initial"
}
```

### Submit Assessment
```
POST /api/assessment/submit
Authorization: Bearer <token>

{
  "assessment_id": 123,
  "answers": [
    {
      "question_id": 1,
      "user_answer": "Option A",
      "question": { ... }, // full question payload
      "time_taken": 45
    },
    {
      "question_id": 2,
      "code": "function solve(...) { ... }",
      "question": { ... },
      "time_taken": 120
    }
  ],
  "time_taken": 1800
}
```

---

## Groq Question Schema

Each question from Groq follows this structure:

```json
{
  "id": 1,
  "question_type": "mcq" | "coding",
  "difficulty_level": "basic" | "intermediate" | "advanced",
  "skill_tested": "JavaScript",
  "time_limit": 90,
  "points": 1,
  
  // MCQ fields
  "question_text": "What is a closure?",
  "options": [{"text": "A function..."}],
  "correct_answer": "A function...",
  
  // Coding fields
  "problem_text": "Write function to reverse array",
  "language": "javascript",
  "starter_code": "function solve(arr) { ... }",
  "test_cases": [
    {"input": [1,2,3], "expected": [3,2,1]}
  ],
  "explanation": "..."
}
```

---

## Scoring Algorithm

### Weighted Difficulty
- **Basic**: 30% weight
- **Intermediate**: 40% weight
- **Advanced**: 30% weight

### Formula
```javascript
basicScore = (basicCorrect / 10) * 100
intermediateScore = (intermediateCorrect / 10) * 100
advancedScore = (advancedCorrect / 10) * 100

overallScore = (basicScore * 0.3 + intermediateScore * 0.4 + advancedScore * 0.3) * 10
// Result: 0-1000
```

### Category Scores
- **Coding Score**: 85% of overall
- **Aptitude Score**: Basic score * 7.5
- **Interview Score**: Intermediate score * 7

---

## Code Evaluation (VM2)

Coding questions are evaluated safely using VM2:

```javascript
const vm = new NodeVM({
  console: 'redirect',
  sandbox: {},
  require: false,
  wrapper: 'commonjs'
});

const exported = vm.run(userCode, 'vm.js');
const solve = exported?.solve || exported;

for (const tc of test_cases) {
  const output = solve(...tc.input);
  const ok = JSON.stringify(output) === JSON.stringify(tc.expected);
  // ...
}
```

---

## Full-Screen Mode

Users can toggle full-screen during assessment:

```javascript
const toggleFullscreen = async () => {
  if (!document.fullscreenElement) {
    await document.documentElement.requestFullscreen();
  } else {
    await document.exitFullscreen();
  }
};
```

---

## Troubleshooting

### Questions not generating
- Check `GROQ_API_KEY` in `.env`
- Verify Groq API quota/limits
- Check backend logs for Groq errors

### Coding evaluation fails
- Ensure `vm2` is installed: `npm install vm2`
- Check user's code exports a `solve` function
- Verify test cases are valid JSON

### Database errors
- Run migration to make `question_id` nullable
- Ensure job_readiness tables exist in Supabase

---

## Security Notes

⚠️ **VM2 Sandbox** – Code runs in isolated environment with no access to filesystem, network, or Node.js modules  
⚠️ **Row Level Security** – Supabase RLS enabled on all tables  
⚠️ **Service Role** – Backend uses `supabaseAdmin` to bypass RLS for server operations  

---

## Next Steps

1. **More languages** – Add Python, Java support for coding questions
2. **Video proctoring** – Integrate webcam monitoring during assessment
3. **Adaptive difficulty** – Adjust question difficulty based on performance
4. **Detailed analytics** – Skill breakdown, time per question charts

---

**Built with**: Next.js, Express, Supabase, Groq AI, Monaco Editor, VM2
