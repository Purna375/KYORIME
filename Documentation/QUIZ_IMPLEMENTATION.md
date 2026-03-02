# Quiz System Implementation

## Overview
Complete AI-powered quiz/exam system with fullscreen enforcement, real-time feedback, and database storage.

## Architecture

### Database Schema
- **quizzes**: Quiz metadata (topic, difficulty, num_questions, time_limit)
- **quiz_questions**: Question details (question_text, options JSONB, correct_answer, explanation)
- **quiz_attempts**: User attempts (answers JSONB, score, percentage, feedback, exit_count)

### Backend (Express.js + Supabase)

#### Controllers (`backend/src/controllers/quizController.js`)
- `generateQuiz()`: Uses Qwen/Qwen2.5-72B-Instruct to generate quiz questions
- `getQuiz()`: Fetch quiz metadata
- `getQuizQuestions()`: Fetch questions without correct answers
- `submitQuiz()`: Calculate score + generate AI feedback using meta-llama/Llama-3.3-70B-Instruct
- `getUserAttempts()`: Get user's quiz history

#### Routes (`backend/src/routes/quizRoutes.js`)
- POST `/api/quiz/generate` - Generate new quiz
- GET `/api/quiz/:id` - Get quiz details
- GET `/api/quiz/:id/questions` - Get questions
- POST `/api/quiz/submit` - Submit answers and get results
- GET `/api/quiz/user/:userId/attempts` - Get user's attempts

### Frontend (Next.js + React)

#### API Integration (`frontend1/utils/api.js`)
- `realQuizApi.generate()` - Call quiz generation
- `realQuizApi.getQuestions()` - Fetch questions
- `realQuizApi.submit()` - Submit quiz
- `realQuizApi.getUserAttempts()` - Get attempts

#### Components

**QuizStartDialog.jsx**
- Collects input (topic, difficulty, num_questions)
- Calls backend to generate quiz
- Stores quiz ID in state and localStorage
- Shows quiz preview with exam details

**QuizInterface.jsx**
- Enforces fullscreen mode
- Tracks fullscreen exits (auto-submits on exit)
- Displays questions from database
- Manages quiz state (answers, time, navigation)
- Submits to backend on completion
- Passes results to QuizResults

**QuizResults.jsx**
- Displays score, percentage, time taken
- Shows AI-generated feedback from backend
- Circular progress indicator
- Question review with correct answers
- Performance metrics

## Workflow

1. **User Input**
   - User clicks quiz tool → Dialog opens
   - Enters: topic, difficulty, number of questions
   - Clicks "Create Quiz"

2. **AI Generation**
   - Frontend calls `POST /api/quiz/generate`
   - Backend uses Qwen to generate questions with answers
   - Saves to database (quizzes + quiz_questions tables)
   - Returns quiz ID to frontend

3. **Quiz Preview**
   - Displays exam details (topic, difficulty, questions, time)
   - Shows "Ready to Start?" button
   - User clicks → Fullscreen warning modal

4. **Instructions & Warning**
   - "Exam will be in full screen mode"
   - "Exiting fullscreen will auto-submit"
   - Other quiz rules
   - User clicks "Start Quiz"

5. **Quiz Taking**
   - Enters fullscreen mode
   - Fetches questions from database (without correct answers)
   - Displays questions one by one
   - Tracks answers, time, exit count
   - User submits quiz

6. **Submission & Results**
   - Frontend calls `POST /api/quiz/submit`
   - Backend:
     - Calculates score by comparing answers
     - Generates personalized feedback using Llama model
     - Stores in quiz_attempts table
     - Returns results + feedback
   - Frontend displays results with AI feedback

## AI Models

### Quiz Generation (Qwen)
- **Model**: `Qwen/Qwen2.5-72B-Instruct`
- **Purpose**: Generate quiz questions with options and answers
- **Output**: JSON array of questions
- **Temperature**: 0.7
- **Max Tokens**: 4096

### Feedback Analysis (Llama)
- **Model**: `meta-llama/Llama-3.3-70B-Instruct`
- **Purpose**: Analyze user performance and generate feedback
- **Input**: Questions, user answers, correct answers, score, time
- **Output**: Personalized feedback text
- **Temperature**: 0.7
- **Max Tokens**: 1024

## Features

### Fullscreen Enforcement
- Automatically enters fullscreen on quiz start
- Tracks fullscreen exits
- Auto-submits quiz if user exits fullscreen
- Prevents cheating

### AI Feedback
- Analyzes overall performance
- Identifies strengths and weaknesses
- Provides specific recommendations
- Offers encouragement and next steps

### Database Storage
- All quizzes stored in Supabase
- Questions stored separately with correct answers
- Attempts tracked with full details
- Row Level Security (RLS) for user privacy

### State Management
- localStorage for quiz resumption
- React state for quiz progress
- Fullscreen state tracking
- Time tracking with auto-submit

## Environment Variables

```env
HUGGINGFACE_API_KEY=your_hf_api_key
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_KEY=your_service_key
```

## Database Setup

Run `backend/database/quiz_schema.sql` in Supabase SQL Editor to create:
- quizzes table
- quiz_questions table
- quiz_attempts table
- RLS policies
- Indexes and triggers

## API Response Format

### Generate Quiz Response
```json
{
  "success": true,
  "quiz": {
    "id": "quiz_1234567890_abc123",
    "title": "JavaScript Quiz",
    "topic": "JavaScript",
    "difficulty": "medium",
    "numQuestions": 10,
    "timeLimit": 600,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Submit Quiz Response
```json
{
  "success": true,
  "result": {
    "attemptId": "attempt_1234567890_abc123",
    "score": 8,
    "totalQuestions": 10,
    "percentage": 80.0,
    "timeTaken": 450,
    "feedback": "Excellent work! You scored 80% on this quiz. Your understanding of JavaScript fundamentals is strong...",
    "detailedAnswers": [
      {
        "questionId": "quiz_123_q1",
        "questionText": "What is closure?",
        "userAnswer": "A function with access to outer scope",
        "correctAnswer": "A function with access to outer scope",
        "isCorrect": true,
        "explanation": "Closures allow functions to access variables from outer scope..."
      }
    ]
  }
}
```

## Testing

1. **Start Backend**:
   ```bash
   cd backend
   npm install
   npm start
   ```

2. **Start Frontend**:
   ```bash
   cd frontend1
   npm install
   npm run dev
   ```

3. **Test Flow**:
   - Navigate to Quizzes page
   - Click a quiz tool
   - Enter topic: "JavaScript"
   - Select difficulty: "Medium"
   - Enter questions: 5
   - Generate → Preview → Start → Complete → View Results

## Files Modified/Created

### Backend
- ✅ `backend/database/quiz_schema.sql` (created)
- ✅ `backend/src/controllers/quizController.js` (created)
- ✅ `backend/src/routes/quizRoutes.js` (created)
- ✅ `backend/src/server.js` (updated)

### Frontend
- ✅ `frontend1/utils/api.js` (updated - added realQuizApi)
- ✅ `frontend1/app/dashboard/quizes-comp/_components/QuizStartDialog.jsx` (updated)
- ✅ `frontend1/app/dashboard/quizes-comp/_components/QuizInterface.jsx` (updated)
- ✅ `frontend1/app/dashboard/quizes-comp/_components/QuizResults.jsx` (updated)

## Next Steps

1. Execute `quiz_schema.sql` in Supabase SQL Editor
2. Ensure `HUGGINGFACE_API_KEY` is set in backend `.env`
3. Test quiz generation
4. Test quiz taking with fullscreen
5. Test quiz submission and feedback
6. Verify database storage

## Security Features

- RLS policies on all tables
- User-specific access control
- No correct answers exposed during quiz
- Fullscreen enforcement
- Exit count tracking
- Secure API endpoints

## Performance Optimizations

- Questions fetched separately (smaller payload)
- Compressed data storage (if needed)
- Efficient database queries with indexes
- Client-side caching with localStorage
- Optimistic UI updates
