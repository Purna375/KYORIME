# Quick Setup Verification

## 1. Check if Backend is Running

Open a terminal and run:
```bash
curl https://kyorime.vercel.app/api/health
```

Expected: `{"status":"ok"}` or similar response

If you get "connection refused", start the backend:
```bash
cd backend
npm run dev
```

## 2. Check Environment Variables

**Backend (.env):**
```bash
cd backend
cat .env | grep -E "GROQ_API_KEY|HUGGINGFACE_API_KEY|SUPABASE"
```

Should see:
- `GROQ_API_KEY=gsk_...`
- `HUGGINGFACE_API_KEY=hf_...`
- `SUPABASE_URL=...`
- `SUPABASE_KEY=...`

**Frontend (.env.local):**
```bash
cd frontend1
cat .env.local | grep BACKEND_URL
```

Should see:
- `NEXT_PUBLIC_BACKEND_URL=https://kyorime.vercel.app`

## 3. Check Database Tables

In Supabase SQL Editor, run:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'interview%';
```

Should return 5 tables:
- interviews
- interview_questions
- interview_responses
- interview_analytics
- interview_transcripts

If no tables found, run the migration:
```sql
-- Paste contents of backend/database/mock_interview_schema.sql
```

## 4. Test API Connection

```bash
# Get your JWT token from browser localStorage (key: 'backend_token')
TOKEN="your_token_here"

# Test upload endpoint
curl -X POST https://kyorime.vercel.app/api/interviews/resumes/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "resume=@path/to/resume.pdf"
```

Expected: `{"success":true, "data": {...}}`

## 5. Test WebSocket Connection

In browser console (F12):
```javascript
const { io } = require('socket.io-client');
const socket = io('https://kyorime.vercel.app', {
  auth: {
    token: localStorage.getItem('backend_token')
  }
});

socket.on('connect', () => console.log('Connected!', socket.id));
socket.on('connect_error', (err) => console.error('Error:', err.message));
```

Expected: `Connected! <socket-id>`

## 6. Common Issues & Fixes

### Issue: "WebSocket connection error"
**Fix:** Backend not running
```bash
cd backend && npm run dev
```

### Issue: "Authentication token required"
**Fix:** Not logged in or token expired
- Go to `/sign-in` and log in again

### Issue: "Interview not found"
**Fix:** Interview wasn't created properly
- Check browser Network tab (F12)
- Look for failed POST request to `/api/interviews`
- Check error response

### Issue: "Failed to upload resume"
**Fix:** File size or type issue
- Max size: 10MB
- Only PDF files allowed
- Check if SUPABASE_KEY is correct

### Issue: "Failed to generate questions"
**Fix:** Groq API issue
- Check GROQ_API_KEY in backend/.env
- Verify API key at https://console.groq.com/keys
- Check quota: https://console.groq.com/

### Issue: "TTS not working"
**Fix:** Hugging Face API issue
- Check HUGGINGFACE_API_KEY in backend/.env
- Verify token at https://huggingface.co/settings/tokens
- Try alternative TTS model

## 7. Full System Check

Run this in backend directory:
```bash
npm run dev
```

Look for these messages:
```
✅ "Server running on port 5000"
✅ "WebSocket server initialized"
✅ No errors about GROQ_API_KEY or HUGGINGFACE_API_KEY
```

Run this in frontend directory:
```bash
npm run dev
```

Look for:
```
✅ "ready started server on 0.0.0.0:3000"
```

Then visit: https://kyorime-app.vercel.app/dashboard/ai-interview

---

## Still Not Working?

1. Check backend logs:
```bash
cat backend/logs/error.log
```

2. Check browser console (F12) for errors

3. Re-run database migration

4. Restart both servers

5. Clear browser cache and localStorage

---

**Status Indicators:**
- 🟢 Green = Working
- 🟡 Yellow = Warning
- 🔴 Red = Error

**Next Steps:**
Once all checks pass (🟢), try starting an interview!
