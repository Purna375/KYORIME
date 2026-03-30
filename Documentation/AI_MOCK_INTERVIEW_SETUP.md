# AI Mock Interview - Complete Setup & Integration Guide

## 🎯 Overview
Real-time AI Mock Interview system with WebSocket communication, featuring:
- **Free AI Services**: Groq (STT, LLM) + Hugging Face (TTS)
- **Real-time Communication**: WebSocket via Socket.io
- **Text-only Storage**: No video/audio files stored
- **Resume Reuse**: Parse once, retake multiple times

---

## 📋 Prerequisites

### 1. API Keys (Required)
Get your free API keys:

#### Groq API
1. Visit: https://console.groq.com/
2. Sign up / Log in
3. Go to "API Keys" section
4. Create new key
5. Copy the key (starts with `gsk_...`)

#### Hugging Face API
1. Visit: https://huggingface.co/settings/tokens
2. Sign up / Log in
3. Create new token (read access is enough)
4. Copy the token (starts with `hf_...`)

### 2. Environment Setup

**Backend (.env file)**
Add these lines to `backend/.env`:
```env
# AI Services
GROQ_API_KEY=gsk_your_key_here
HUGGINGFACE_API_KEY=hf_your_key_here

# Frontend URL (already exists)
FRONTEND_URL=https://kyorime-app.vercel.app
```

**Frontend (.env.local file)**
Create/update `frontend1/.env.local`:
```env
NEXT_PUBLIC_BACKEND_URL=https://kyorime.vercel.app
```

---

## 🗄️ Database Setup

### Run the Migration
Execute the SQL schema in your Supabase project:

1. Open Supabase Dashboard → SQL Editor
2. Copy contents from: `backend/database/mock_interview_schema.sql`
3. Run the query
4. Verify 6 tables created:
   - `user_resumes`
   - `interviews`
   - `interview_questions`
   - `interview_responses`
   - `interview_analytics`
   - `interview_transcripts`

---

## 🚀 Running the Application

### 1. Start Backend (Terminal 1)
```bash
cd backend
npm run dev
```

Expected output:
```
🚀 Server running on port 5000
✅ WebSocket server initialized
```

### 2. Start Frontend (Terminal 2)
```bash
cd frontend1
npm run dev
```

Expected output:
```
- ready started server on 0.0.0.0:3000, url: https://kyorime-app.vercel.app
```

---

## 🎤 Testing the Interview Flow

### Step 1: Access the Interview Page
1. Navigate to: `https://kyorime-app.vercel.app/dashboard/ai-interview`
2. You should see the **InterviewStartDialog**

### Step 2: Upload Resume & Start
1. Fill in the form:
   - **Name**: Your full name
   - **Role**: Job position (e.g., "Software Engineer")
   - **Company**: Target company name
   - **Years of Experience**: Number
   - **Resume**: Upload PDF file
2. Click **"Start Interview"**

### Step 3: Grant Permissions
1. Browser will ask for:
   - 🎤 **Microphone access** - Click "Allow"
   - 📹 **Camera access** - Click "Allow"
2. Page will automatically enter fullscreen mode

### Step 4: Interview Experience
1. **AI will speak the first question** (via TTS)
2. **Click the microphone button** to start answering
3. **Speak your answer** (STT will transcribe in real-time)
4. **Click microphone again** to stop recording
5. **AI evaluates** your response and asks next question
6. Repeat for all questions

### Step 5: End Interview
1. Click **"End Interview"** button
2. Confirm in the dialog
3. View your **results page** with:
   - Overall score
   - Question-by-question breakdown
   - Feedback and recommendations
   - Speaking analytics (pace, filler words, etc.)

---

## 🔧 Troubleshooting

### Issue: "Socket not initialized" Error
**Solution**: Make sure you're logged in and have a valid JWT token
```javascript
// In your auth context, initialize socket after login:
import { initializeSocket } from '@/lib/socket';

// After successful login:
const token = user.access_token; // or however you store it
initializeSocket(token);
```

### Issue: Audio Not Playing
**Causes**:
- Browser autoplay restrictions
- Audio context not initialized
- Hugging Face API rate limit

**Solution**:
1. Check browser console for errors
2. Ensure user interaction before playing audio
3. Verify HUGGINGFACE_API_KEY is valid

### Issue: Transcription Not Working
**Causes**:
- Microphone permissions denied
- Groq API rate limit
- Audio format not supported

**Solution**:
1. Grant microphone permissions
2. Check Groq API quota: https://console.groq.com/
3. Verify browser supports `MediaRecorder` with `audio/webm`

### Issue: Database Connection Error
**Cause**: Supabase URL/Key incorrect

**Solution**:
```env
# Check backend/.env:
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_anon_key_here
```

### Issue: CORS Error
**Cause**: Frontend/Backend URL mismatch

**Solution**:
1. Verify `FRONTEND_URL=https://kyorime-app.vercel.app` in backend `.env`
2. Check CORS configuration in `backend/src/server.js`

---

## 🎨 Customization

### Change Number of Questions
Edit `backend/src/services/questionGenerator.js`:
```javascript
const questionConfig = {
  technical: 4,    // Change from 4
  behavioral: 3,   // Change from 3
  situational: 2,  // Change from 2
  roleSpecific: 1  // Change from 1
};
```

### Change TTS Voice/Model
Edit `backend/src/services/textToSpeech.js`:
```javascript
// Try different models:
const MODEL = 'facebook/mms-tts-eng';  // Fast, good quality
// const MODEL = 'suno/bark';          // Current, very natural
```

### Change STT Model
Edit `backend/src/services/speechToText.js`:
```javascript
// Switch Whisper model:
model: 'whisper-large-v3'  // Best accuracy, slower
// model: 'whisper-medium'  // Balanced
```

### Change LLM Model
Edit `backend/src/config/groq.js` and update all services:
```javascript
// Available Groq models:
model: 'llama-3.1-70b-versatile'    // Current, best quality
// model: 'llama-3.1-8b-instant'    // Faster, lower quality
// model: 'mixtral-8x7b-32768'      // Alternative
```

---

## 📊 Architecture Overview

```
┌─────────────┐      WebSocket       ┌─────────────┐
│   Frontend  │◄────────────────────►│   Backend   │
│  (Next.js)  │   Socket.io Client   │  (Express)  │
└─────────────┘                      └─────────────┘
      │                                     │
      │                              ┌──────┴──────┐
      │                              │             │
      │                         ┌────▼────┐   ┌───▼────┐
      │                         │  Groq   │   │Hugging │
      │                         │ Whisper │   │  Face  │
      │                         │  (STT)  │   │  Bark  │
      │                         └─────────┘   │  (TTS) │
      │                              │        └────────┘
      │                         ┌────▼────┐
      │                         │  Groq   │
      │                         │ Llama   │
      │                         │  (LLM)  │
      │                         └─────────┘
      │                              │
      ▼                              ▼
┌─────────────────────────────────────────┐
│           Supabase PostgreSQL           │
│  (Resumes, Questions, Responses, etc.)  │
└─────────────────────────────────────────┘
```

### Real-time Flow:
1. **Start**: Frontend emits `interview:start` with interviewId
2. **Ready**: Backend sends `interview:ready` with first question
3. **TTS**: Backend sends `question:audio` chunks (AI speaks)
4. **User Speaks**: Frontend streams `audio:chunk` to backend
5. **STT**: Backend sends `transcription:partial` as user speaks
6. **Evaluate**: Backend sends `evaluation:complete` with score
7. **Next**: Backend sends `question:next` (repeat 3-6)
8. **End**: Frontend emits `interview:end`, backend sends `interview:complete`

---

## 📁 File Structure

### Backend
```
backend/
├── database/
│   └── mock_interview_schema.sql       # Database schema
├── src/
│   ├── config/
│   │   ├── groq.js                     # Groq client
│   │   └── huggingface.js              # HF client
│   ├── services/
│   │   ├── resumeParser.js             # PDF → JSON
│   │   ├── questionGenerator.js        # AI questions
│   │   ├── speechToText.js             # Groq Whisper
│   │   ├── textToSpeech.js             # HF Bark
│   │   └── interviewEvaluator.js       # AI scoring
│   ├── websocket/
│   │   └── interviewSocket.js          # Socket handlers
│   ├── controllers/
│   │   └── interviewController.js      # API endpoints
│   ├── routes/
│   │   └── interview.routes.js         # Express routes
│   └── server.js                       # Main server
```

### Frontend
```
frontend1/
├── lib/
│   └── socket.js                       # Socket.io client
├── app/dashboard/ai-interview/
│   ├── Interview.jsx                   # Main page
│   └── _components/
│       ├── InterviewStartDialog.jsx    # Upload resume
│       ├── InterviewInterfaceWithSocket.jsx  # Real-time interview
│       ├── InterviewResults.jsx        # Results display
│       └── InterviewSettings.jsx       # Device settings
```

---

## 🔐 Security Notes

1. **API Keys**: Never commit `.env` files to git
2. **JWT Tokens**: Stored securely in httpOnly cookies
3. **File Uploads**: Limited to 10MB PDFs only
4. **Rate Limiting**: Applied to all API routes (100 req/15min)
5. **WebSocket Auth**: Token verified on connection

---

## 🚧 Known Limitations

1. **Groq Free Tier**:
   - 14,000 requests/day
   - 14,000 tokens/minute
   - Should handle ~100 interviews/day

2. **Hugging Face Inference API**:
   - Rate limits vary by model
   - May experience delays during peak hours
   - Consider OpenAI TTS as paid alternative

3. **Browser Compatibility**:
   - Chrome/Edge: Full support ✅
   - Firefox: Full support ✅
   - Safari: Partial (WebRTC issues on iOS)

4. **Audio Quality**:
   - Text-only storage means no playback
   - Transcripts may have STT errors
   - Background noise affects accuracy

---

## 📈 Monitoring & Logs

### Backend Logs
Located in: `backend/logs/`
- `combined.log` - All logs
- `error.log` - Errors only

### Check WebSocket Connections
```javascript
// In browser console (frontend):
import { getSocket } from '@/lib/socket';
const socket = getSocket();
console.log('Connected:', socket.connected);
console.log('Socket ID:', socket.id);
```

### API Health Check
```bash
curl https://kyorime.vercel.app/api/health
```

---

## 🎉 Success Checklist

- [ ] API keys added to `.env`
- [ ] Database schema executed in Supabase
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Resume uploaded successfully
- [ ] Interview starts in fullscreen
- [ ] AI speaks first question (TTS works)
- [ ] Microphone captures audio (STT works)
- [ ] Real-time transcription appears
- [ ] Questions advance automatically
- [ ] Interview completes with results

---

## 💡 Next Steps

1. **Add Video Recording** (optional):
   - Store video in Cloudinary/S3
   - Requires additional storage costs

2. **Add More LLM Providers**:
   - OpenAI GPT-4
   - Anthropic Claude
   - Google Gemini

3. **Enhance Analytics**:
   - Sentiment analysis
   - Body language (if video)
   - Confidence scoring

4. **Multi-language Support**:
   - Groq Whisper supports 50+ languages
   - Update UI for language selection

5. **Practice Mode**:
   - Unlimited retakes
   - No scoring
   - Tips during interview

---

## 📞 Support

If you encounter issues:
1. Check this guide's troubleshooting section
2. Review browser console for errors
3. Check backend logs in `backend/logs/`
4. Verify API keys are valid and have quota

---

**Built with ❤️ using free & open-source AI models**
