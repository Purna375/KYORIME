# AI Mock Interview - API Reference

## Base URL
```
https://kyorime.vercel.app/api
```

All API routes require authentication via JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## REST API Endpoints

### 1. Upload Resume

**POST** `/interviews/resumes/upload`

Upload and parse a resume PDF.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: multipart/form-data
```

**Body (Form Data):**
```
resume: <PDF file>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Resume uploaded and parsed successfully",
  "data": {
    "resumeId": "uuid",
    "hash": "sha256_hash",
    "parsed": {
      "personalInfo": {
        "name": "John Doe",
        "email": "john@example.com",
        "phone": "+1234567890",
        "location": "San Francisco, CA"
      },
      "summary": "Experienced software engineer...",
      "skills": ["JavaScript", "Python", "React"],
      "experience": [
        {
          "company": "Tech Corp",
          "position": "Senior Engineer",
          "duration": "2020-2024",
          "responsibilities": ["..."]
        }
      ],
      "education": [
        {
          "institution": "University Name",
          "degree": "BS Computer Science",
          "year": "2020"
        }
      ]
    }
  }
}
```

**Errors:**
- `400`: No file uploaded or invalid file type
- `413`: File too large (max 10MB)
- `500`: Parsing error

---

### 2. Get User's Resumes

**GET** `/interviews/resumes`

Get all resumes uploaded by the authenticated user.

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "filename": "resume.pdf",
      "hash": "sha256_hash",
      "parsed_data": { /* same as upload response */ },
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

### 3. Create Interview

**POST** `/interviews`

Create a new interview session.

**Body:**
```json
{
  "resumeId": "uuid",  // From upload response
  "role": "Software Engineer",
  "company": "Tech Corp",
  "experienceLevel": 5  // Years of experience
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Interview created successfully",
  "data": {
    "interviewId": "uuid",
    "resumeId": "uuid",
    "role": "Software Engineer",
    "company": "Tech Corp",
    "status": "pending",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

**Errors:**
- `400`: Invalid input or resume not found
- `404`: Resume doesn't belong to user

---

### 4. Get Interview

**GET** `/interviews/:interviewId`

Get details of a specific interview.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "resume_id": "uuid",
    "role": "Software Engineer",
    "company": "Tech Corp",
    "status": "completed",
    "total_questions": 10,
    "questions_answered": 10,
    "overall_score": 85,
    "duration_seconds": 1800,
    "started_at": "2024-01-15T10:30:00Z",
    "completed_at": "2024-01-15T11:00:00Z"
  }
}
```

---

### 5. Get Interview Results

**GET** `/interviews/:interviewId/results`

Get detailed results including all questions, responses, and analytics.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "interview": {
      "id": "uuid",
      "role": "Software Engineer",
      "company": "Tech Corp",
      "overall_score": 85,
      "duration_seconds": 1800
    },
    "questions": [
      {
        "id": "uuid",
        "question_text": "Tell me about yourself",
        "question_type": "behavioral",
        "response": {
          "transcript": "I am a software engineer...",
          "score": 90,
          "feedback": "Excellent structure and clarity...",
          "duration_seconds": 120
        }
      }
    ],
    "analytics": {
      "speaking_pace_wpm": 145,
      "filler_words_count": 12,
      "filler_words_rate": 8.3,
      "average_response_time": 180,
      "confidence_level": "high",
      "technical_score": 88,
      "behavioral_score": 82,
      "communication_score": 87
    }
  }
}
```

---

### 6. Get User's Interviews

**GET** `/interviews`

Get all interviews for the authenticated user.

**Query Parameters:**
```
?status=completed  // Optional: filter by status (pending, in_progress, completed)
?limit=10          // Optional: limit results (default: 50)
?offset=0          // Optional: pagination offset
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "role": "Software Engineer",
      "company": "Tech Corp",
      "status": "completed",
      "overall_score": 85,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "pagination": {
    "total": 25,
    "limit": 10,
    "offset": 0
  }
}
```

---

### 7. Retake Interview

**POST** `/interviews/:interviewId/retake`

Create a new interview using the same resume.

**Body:**
```json
{
  "role": "Senior Software Engineer",  // Optional: change role
  "company": "New Tech Corp"           // Optional: change company
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "New interview created successfully",
  "data": {
    "newInterviewId": "uuid",
    "resumeId": "uuid",
    "role": "Senior Software Engineer",
    "company": "New Tech Corp"
  }
}
```

---

### 8. Delete Interview

**DELETE** `/interviews/:interviewId`

Delete an interview and all associated data.

**Response (200):**
```json
{
  "success": true,
  "message": "Interview deleted successfully"
}
```

**Errors:**
- `403`: Interview doesn't belong to user
- `404`: Interview not found

---

## WebSocket Events

### Connection

**URL:** `wss://kyorime.vercel.app`

**Authentication:**
```javascript
const socket = io('https://kyorime.vercel.app', {
  auth: {
    token: 'your_jwt_token'
  }
});
```

---

### Client → Server Events

#### 1. Start Interview

```javascript
socket.emit('interview:start', {
  interviewId: 'uuid'
});
```

**Server Response:** `interview:ready` event

---

#### 2. Stream Audio Chunk

```javascript
socket.emit('audio:chunk', {
  interviewId: 'uuid',
  audioChunk: 'base64_encoded_audio'
});
```

Send during recording for real-time processing.

---

#### 3. Stop Recording

```javascript
socket.emit('audio:stop', {
  interviewId: 'uuid',
  audioData: 'base64_encoded_audio'  // Final audio blob
});
```

**Server Response:** `transcription:final` → `evaluation:complete` → `question:next`

---

#### 4. End Interview

```javascript
socket.emit('interview:end', {
  interviewId: 'uuid'
});
```

**Server Response:** `interview:complete` with full results

---

### Server → Client Events

#### 1. Interview Ready

Sent after `interview:start` with first question.

```javascript
socket.on('interview:ready', (data) => {
  console.log(data);
  // {
  //   interviewId: 'uuid',
  //   question: {
  //     id: 'uuid',
  //     text: 'Tell me about yourself',
  //     type: 'behavioral',
  //     number: 1
  //   },
  //   totalQuestions: 10
  // }
});
```

---

#### 2. Question Audio (TTS)

Audio chunks for AI speaking the question.

```javascript
socket.on('question:audio', (data) => {
  console.log('Audio chunk received');
  // {
  //   audioChunk: 'base64_encoded_audio'
  // }
  // Play this audio chunk
});
```

---

#### 3. Question Audio Complete

AI finished speaking.

```javascript
socket.on('question:audio:complete', () => {
  console.log('AI finished speaking');
  // Enable microphone for user response
});
```

---

#### 4. Transcription Partial

Real-time transcription as user speaks.

```javascript
socket.on('transcription:partial', (data) => {
  console.log(data);
  // {
  //   transcript: 'I am a software engineer...'
  // }
  // Display on screen
});
```

---

#### 5. Transcription Final

Complete transcription after user stops speaking.

```javascript
socket.on('transcription:final', (data) => {
  console.log(data);
  // {
  //   transcript: 'I am a software engineer with 5 years of experience...',
  //   duration: 120,
  //   speechAnalysis: {
  //     speakingPaceWpm: 145,
  //     fillerWordsCount: 3,
  //     fillerWordsRate: 2.1
  //   }
  // }
});
```

---

#### 6. Evaluation Complete

AI evaluation of the user's response.

```javascript
socket.on('evaluation:complete', (data) => {
  console.log(data);
  // {
  //   questionId: 'uuid',
  //   evaluation: {
  //     score: 85,
  //     feedback: 'Great answer! Clear structure and relevant examples...',
  //     strengths: ['Clear communication', 'Relevant experience'],
  //     improvements: ['Could add more specific metrics']
  //   }
  // }
});
```

---

#### 7. Next Question

Next question with audio.

```javascript
socket.on('question:next', (data) => {
  console.log(data);
  // {
  //   question: {
  //     id: 'uuid',
  //     text: 'Why are you interested in this role?',
  //     type: 'behavioral',
  //     number: 2
  //   },
  //   totalQuestions: 10
  // }
  // Followed by 'question:audio' events
});
```

---

#### 8. Interview Complete

Interview finished with full results.

```javascript
socket.on('interview:complete', (data) => {
  console.log(data);
  // {
  //   interviewId: 'uuid',
  //   overallScore: 85,
  //   totalQuestions: 10,
  //   questionsAnswered: 10,
  //   duration: 1800,
  //   analytics: {
  //     technicalScore: 88,
  //     behavioralScore: 82,
  //     communicationScore: 87,
  //     averageSpeakingPace: 145,
  //     fillerWordsCount: 12
  //   },
  //   recommendations: [
  //     'Practice STAR method for behavioral questions',
  //     'Reduce filler words like "um" and "like"'
  //   ]
  // }
});
```

---

#### 9. Error

Any error during the interview.

```javascript
socket.on('error', (error) => {
  console.error(error);
  // {
  //   message: 'Error description',
  //   code: 'ERROR_CODE'
  // }
});
```

---

## Error Codes

### HTTP Errors

| Code | Message | Description |
|------|---------|-------------|
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Invalid or missing JWT token |
| 403 | Forbidden | Resource doesn't belong to user |
| 404 | Not Found | Resource doesn't exist |
| 413 | Payload Too Large | File exceeds 10MB limit |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### WebSocket Error Codes

| Code | Description |
|------|-------------|
| INTERVIEW_NOT_FOUND | Interview ID doesn't exist |
| INTERVIEW_NOT_STARTED | Interview not in started state |
| AUDIO_PROCESSING_ERROR | Failed to process audio |
| STT_ERROR | Speech-to-text failed |
| TTS_ERROR | Text-to-speech failed |
| EVALUATION_ERROR | Failed to evaluate response |
| QUESTION_GENERATION_ERROR | Failed to generate question |

---

## Rate Limits

- **General API**: 100 requests per 15 minutes
- **Resume Upload**: 10 uploads per hour
- **Interview Creation**: 20 interviews per day

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642246800
```

---

## Data Models

### Resume
```typescript
interface Resume {
  id: string;
  user_id: string;
  filename: string;
  file_hash: string;
  parsed_data: {
    personalInfo: {
      name: string;
      email?: string;
      phone?: string;
      location?: string;
    };
    summary?: string;
    skills: string[];
    experience: Array<{
      company: string;
      position: string;
      duration: string;
      responsibilities: string[];
    }>;
    education: Array<{
      institution: string;
      degree: string;
      year: string;
    }>;
  };
  created_at: string;
}
```

### Interview
```typescript
interface Interview {
  id: string;
  user_id: string;
  resume_id: string;
  role: string;
  company: string;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  total_questions: number;
  questions_answered: number;
  overall_score?: number;
  duration_seconds?: number;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}
```

### Question
```typescript
interface Question {
  id: string;
  interview_id: string;
  question_text: string;
  question_type: 'technical' | 'behavioral' | 'situational' | 'role_specific';
  question_number: number;
  difficulty_level?: 'easy' | 'medium' | 'hard';
  created_at: string;
}
```

### Response
```typescript
interface Response {
  id: string;
  interview_id: string;
  question_id: string;
  transcript: string;
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
  duration_seconds: number;
  created_at: string;
}
```

### Analytics
```typescript
interface Analytics {
  id: string;
  interview_id: string;
  speaking_pace_wpm: number;
  filler_words_count: number;
  filler_words_rate: number;
  average_response_time: number;
  confidence_level: 'low' | 'medium' | 'high';
  technical_score?: number;
  behavioral_score?: number;
  communication_score?: number;
  recommendations: string[];
  created_at: string;
}
```

---

## Example Usage

### Complete Interview Flow

```javascript
import { io } from 'socket.io-client';

// 1. Upload Resume
const formData = new FormData();
formData.append('resume', pdfFile);

const uploadResponse = await fetch('https://kyorime.vercel.app/api/interviews/resumes/upload', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const { data: { resumeId } } = await uploadResponse.json();

// 2. Create Interview
const createResponse = await fetch('https://kyorime.vercel.app/api/interviews', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    resumeId,
    role: 'Software Engineer',
    company: 'Tech Corp',
    experienceLevel: 5
  })
});

const { data: { interviewId } } = await createResponse.json();

// 3. Connect WebSocket
const socket = io('https://kyorime.vercel.app', {
  auth: { token }
});

// 4. Set up event listeners
socket.on('interview:ready', (data) => {
  console.log('First question:', data.question.text);
});

socket.on('question:audio', (data) => {
  playAudio(data.audioChunk);
});

socket.on('transcription:final', (data) => {
  console.log('You said:', data.transcript);
});

socket.on('evaluation:complete', (data) => {
  console.log('Score:', data.evaluation.score);
  console.log('Feedback:', data.evaluation.feedback);
});

socket.on('interview:complete', (data) => {
  console.log('Interview complete! Score:', data.overallScore);
});

// 5. Start Interview
socket.emit('interview:start', { interviewId });

// 6. Record and Send Audio
const mediaRecorder = new MediaRecorder(stream);
mediaRecorder.ondataavailable = (event) => {
  const reader = new FileReader();
  reader.onloadend = () => {
    const base64 = reader.result.split(',')[1];
    socket.emit('audio:chunk', {
      interviewId,
      audioChunk: base64
    });
  };
  reader.readAsDataURL(event.data);
};
mediaRecorder.start(1000); // Send every 1 second

// 7. Stop Recording
mediaRecorder.stop();
const audioBlob = new Blob(chunks, { type: 'audio/webm' });
const base64Audio = await blobToBase64(audioBlob);
socket.emit('audio:stop', {
  interviewId,
  audioData: base64Audio
});

// 8. End Interview
socket.emit('interview:end', { interviewId });
```

---

## Testing with cURL

### Upload Resume
```bash
curl -X POST https://kyorime.vercel.app/api/interviews/resumes/upload \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "resume=@/path/to/resume.pdf"
```

### Create Interview
```bash
curl -X POST https://kyorime.vercel.app/api/interviews \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "resumeId": "uuid",
    "role": "Software Engineer",
    "company": "Tech Corp",
    "experienceLevel": 5
  }'
```

### Get Interview Results
```bash
curl -X GET https://kyorime.vercel.app/api/interviews/{interviewId}/results \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## WebSocket Testing with Socket.io Client

```javascript
const io = require('socket.io-client');

const socket = io('https://kyorime.vercel.app', {
  auth: {
    token: 'YOUR_JWT_TOKEN'
  }
});

socket.on('connect', () => {
  console.log('Connected:', socket.id);
  
  // Start interview
  socket.emit('interview:start', {
    interviewId: 'YOUR_INTERVIEW_ID'
  });
});

socket.on('interview:ready', (data) => {
  console.log('Question:', data.question.text);
});

socket.on('error', (error) => {
  console.error('Error:', error);
});
```

---

## AI Model Information

### Groq Whisper (STT)
- **Model**: `whisper-large-v3`
- **Languages**: 50+ languages supported
- **Accuracy**: ~95% for clear English
- **Latency**: ~2-3 seconds

### Groq Llama (LLM)
- **Model**: `llama-3.1-70b-versatile`
- **Context**: 32,768 tokens
- **Use Cases**: Question generation, evaluation
- **Response Time**: ~1-2 seconds

### Hugging Face Bark (TTS)
- **Model**: `suno/bark`
- **Quality**: Natural, human-like
- **Latency**: ~5-10 seconds per sentence
- **Streaming**: Supported

---

**API Version**: 1.0.0
**Last Updated**: January 2024
