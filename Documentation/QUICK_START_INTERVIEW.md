# AI Mock Interview - Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Get API Keys (2 minutes)

**Groq (Free)**
1. Go to: https://console.groq.com/keys
2. Click "Create API Key"
3. Copy the key (starts with `gsk_`)

**Hugging Face (Free)**
1. Go to: https://huggingface.co/settings/tokens
2. Click "New token"
3. Copy the token (starts with `hf_`)

### Step 2: Configure Environment (1 minute)

**Backend:**
```bash
cd backend
# Add to .env file:
GROQ_API_KEY=gsk_your_key_here
HUGGINGFACE_API_KEY=hf_your_key_here
```

**Frontend:**
```bash
cd frontend1
# Create .env.local file:
NEXT_PUBLIC_BACKEND_URL=https://kyorime.vercel.app
```

### Step 3: Setup Database (1 minute)

1. Open Supabase Dashboard → SQL Editor
2. Paste contents of `backend/database/mock_interview_schema.sql`
3. Run the query
4. ✅ Done - 6 tables created

### Step 4: Start Servers (1 minute)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend1
npm run dev
```

### Step 5: Test Interview

1. Open: https://kyorime-app.vercel.app/dashboard/ai-interview
2. Click "Start New Interview"
3. Upload resume PDF
4. Allow camera & microphone
5. Answer AI questions
6. View results! 🎉

---

## 🔍 Verify It's Working

### Backend Running?
```
✅ Look for: "Server running on port 5000"
✅ Look for: "WebSocket server initialized"
```

### Frontend Running?
```
✅ Look for: "ready started server on 0.0.0.0:3000"
```

### Database Ready?
```sql
-- Run in Supabase SQL Editor:
SELECT COUNT(*) FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'interview%';

-- Should return: 5 tables
```

### API Keys Valid?
Test Groq:
```bash
curl https://api.groq.com/openai/v1/models \
  -H "Authorization: Bearer YOUR_GROQ_KEY"
```

Test Hugging Face:
```bash
curl https://huggingface.co/api/whoami \
  -H "Authorization: Bearer YOUR_HF_KEY"
```

---

## 🚨 Common Issues

### "Socket not initialized"
→ Make sure you're logged in first
→ Check browser console for connection errors

### "Invalid API key"
→ Double-check your `.env` file
→ Make sure no extra spaces around the key

### "Database error"
→ Run the migration SQL in Supabase
→ Check `SUPABASE_URL` and `SUPABASE_KEY` in backend `.env`

### "CORS error"
→ Verify `FRONTEND_URL=https://kyorime-app.vercel.app` in backend `.env`

---

## 📊 What Happens in an Interview?

```
1. Upload Resume (PDF) 
   ↓ AI parses it
   
2. AI Generates 10 Questions
   ↓ Based on your experience
   
3. AI Speaks Question (TTS)
   ↓ Natural voice output
   
4. You Answer (Speak)
   ↓ Real-time transcription
   
5. AI Evaluates Response
   ↓ Score + Feedback
   
6. Next Question
   ↓ Repeat 3-5
   
7. Final Results
   ↓ Overall score, analytics, tips
```

---

## 🎯 Features

✅ **Real-time Voice Interaction** - Speak naturally, AI responds
✅ **Resume Analysis** - AI tailors questions to your background
✅ **Instant Feedback** - Get scored after each answer
✅ **Speaking Analytics** - Track pace, filler words, confidence
✅ **Unlimited Retakes** - Reuse your resume, try different roles
✅ **100% Free** - Uses Groq + Hugging Face free tiers

---

## 📈 Free Tier Limits

**Groq:**
- 14,400 requests/day
- ~100-150 interviews/day

**Hugging Face:**
- Rate limited by model
- Usually 1000+ requests/day

**Total Cost:** $0/month 💰

---

## 🔥 Next Steps

1. **Try it out** - Do a test interview
2. **Check results** - View your score and feedback
3. **Customize** - Edit question types in `questionGenerator.js`
4. **Deploy** - Use Vercel (frontend) + Railway (backend)

For detailed documentation, see: [AI_MOCK_INTERVIEW_SETUP.md](./AI_MOCK_INTERVIEW_SETUP.md)

---

**Ready? Let's go! 🚀**
