# Coding Practice Module - Quick Setup Guide

## Prerequisites

Before setting up the Coding Practice module, ensure you have:

- ✅ Node.js (v16 or higher)
- ✅ PostgreSQL (v12 or higher)
- ✅ Groq API Key (from https://console.groq.com)
- ✅ Judge0 RapidAPI Key (from https://rapidapi.com/judge0-official/api/judge0-ce) OR self-hosted Judge0

## Step 1: Database Setup

### Run the Schema

```bash
# Connect to PostgreSQL
psql -U postgres -d kalki

# Execute the schema
\i backend/database/coding_practice_schema.sql

# Verify tables were created
\dt coding_*
```

You should see:
- `coding_problems`
- `coding_test_cases`
- `coding_submissions`
- `coding_test_results`
- `coding_ai_feedback`
- `user_coding_progress`
- `coding_problem_sets`
- `judge0_languages`

## Step 2: Environment Configuration

### Backend (.env)

Add the following to your `backend/.env` file:

```env
# Existing variables...
DATABASE_URL=postgresql://user:password@your-db-host:5432/kalki

# Groq AI Configuration
GROQ_API_KEY=gsk_your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile

# Judge0 Configuration (Option 1: RapidAPI)
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=your_rapidapi_key_here
RAPIDAPI_KEY=your_rapidapi_key_here
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com

# OR Judge0 Configuration (Option 2: Self-Hosted)
# JUDGE0_API_URL=https://your-judge0-server.example.com
# JUDGE0_API_KEY=your_auth_token_if_needed
```

### Get API Keys

**Groq API Key:**
1. Visit https://console.groq.com
2. Sign up/Login
3. Navigate to API Keys
4. Create a new key
5. Copy and paste into `.env`

**Judge0 RapidAPI Key:**
1. Visit https://rapidapi.com/judge0-official/api/judge0-ce
2. Sign up and subscribe (free tier available)
3. Copy your API key
4. Paste into `.env`

## Step 3: Install Dependencies

```bash
# Backend (if not already installed)
cd backend
npm install

# The following packages are needed (should already be in package.json):
# - groq-sdk
# - axios (for Judge0 API calls)
# - pg (PostgreSQL client)
```

## Step 4: Verify Installation

### Test Database Connection

```bash
cd backend
node -e "const { Pool } = require('pg'); const pool = new Pool({connectionString: process.env.DATABASE_URL}); pool.query('SELECT COUNT(*) FROM coding_problems').then(r => console.log('✅ Database connected:', r.rows)).catch(e => console.error('❌ Error:', e));"
```

### Test Groq API

```bash
node -e "const Groq = require('groq-sdk'); const g = new Groq({apiKey: process.env.GROQ_API_KEY}); g.chat.completions.create({messages: [{role: 'user', content: 'Hi'}], model: 'llama-3.3-70b-versatile'}).then(r => console.log('✅ Groq API working')).catch(e => console.error('❌ Error:', e));"
```

### Test Judge0 API

```bash
node -e "const axios = require('axios'); axios.get('https://judge0-ce.p.rapidapi.com/languages', {headers: {'X-RapidAPI-Key': process.env.JUDGE0_API_KEY, 'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com'}}).then(r => console.log('✅ Judge0 API working, Languages:', r.data.length)).catch(e => console.error('❌ Error:', e));"
```

## Step 5: Start the Application

### Start Backend

```bash
cd backend
npm run dev
```

Expected output:
```
🚀 Server is running on port 5000
📝 Environment: development
🌐 CORS enabled for: https://kyorime-app.vercel.app
✅ Coding Practice routes registered
```

### Start Frontend

```bash
cd frontend1
npm run dev
```

Expected output:
```
✓ Ready on https://kyorime-app.vercel.app
```

## Step 6: Test the Module

### Via Browser

1. Navigate to https://kyorime-app.vercel.app/dashboard/coding-practice
2. Click "Generate Problem"
3. Select a role (e.g., "Backend Developer")
4. Click "Generate Problem with AI"
5. Wait for problem generation (10-15 seconds)
6. Problem should appear with test cases
7. Write a solution in the code editor
8. Click "Run Code"
9. Wait for execution results (5-10 seconds)
10. View test results and score
11. Click for AI feedback

### Via API (Testing Backend Directly)

```bash
# Generate a problem
curl -X POST https://kyorime.vercel.app/api/coding-practice/generate-problem \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "role": "Backend Developer",
    "difficulty": "Easy",
    "category": "Arrays"
  }'

# Get supported languages
curl https://kyorime.vercel.app/api/coding-practice/languages \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Step 7: Troubleshooting

### Common Issues

#### 1. "Failed to generate problem"

**Cause**: Groq API key issue or rate limiting

**Solution**:
- Verify `GROQ_API_KEY` in `.env`
- Check API quota at https://console.groq.com
- Wait 60 seconds and retry

#### 2. "Failed to submit code" or "Execution timeout"

**Cause**: Judge0 API issue

**Solution**:
- Verify `JUDGE0_API_KEY` in `.env`
- Check RapidAPI subscription status
- Verify network connectivity
- Try self-hosted Judge0 as alternative

#### 3. Database connection errors

**Cause**: PostgreSQL not running or wrong credentials

**Solution**:
```bash
# Check PostgreSQL status
sudo systemctl status postgresql

# Start PostgreSQL
sudo systemctl start postgresql

# Verify connection string in .env
```

#### 4. "Problem not found" after generation

**Cause**: Database transaction issue

**Solution**:
- Check PostgreSQL logs
- Verify all tables created correctly
- Re-run schema if needed

#### 5. Frontend components not rendering

**Cause**: Missing component imports or build issues

**Solution**:
```bash
cd frontend1
rm -rf .next
npm run build
npm run dev
```

## Step 8: Performance Optimization

### Backend

```javascript
// Add connection pooling in your database config
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,  // Maximum connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### Judge0 Rate Limiting

If using RapidAPI free tier:
- Limit: 50 requests/day
- Consider implementing request queuing
- Use batch submission API when available

### Caching

Consider caching:
- Generated problems (if non-user-specific)
- Supported languages list
- User progress data

## Step 9: Production Deployment

### Environment Variables (Production)

```env
NODE_ENV=production
DATABASE_URL=postgresql://user:password@production-db:5432/kalki
FRONTEND_URL=https://your-domain.com

# Use production API endpoints
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
GROQ_API_KEY=prod_gsk_...
```

### Database

```bash
# Create production database
createdb kalki_production

# Run migrations
psql -d kalki_production -f backend/database/coding_practice_schema.sql
```

### Security Checklist

- [ ] All API keys in environment variables (never committed)
- [ ] CORS restricted to production domain
- [ ] Rate limiting enabled
- [ ] HTTPS enabled
- [ ] Database connection over SSL
- [ ] JWT secrets rotated
- [ ] Input validation on all endpoints
- [ ] Error messages don't expose sensitive data

## Step 10: Monitoring

### Add Logging

```javascript
// In backend/src/controllers/codingPracticeController.js
console.log(`Problem generated: ${problemId} for role: ${role}`);
console.log(`Submission ${submissionId} completed with score: ${score}`);
```

### Monitor Key Metrics

- Problem generation time
- Code execution time
- Test case pass rates
- API error rates
- Database query performance
- User engagement metrics

---

## Quick Reference

### Important Files

**Backend:**
- Schema: `backend/database/coding_practice_schema.sql`
- Controller: `backend/src/controllers/codingPracticeController.js`
- Routes: `backend/src/routes/codingPractice.js`
- AI Service: `backend/src/services/codingPracticeAI.js`
- Judge0 Service: `backend/src/services/judge0Service.js`
- Scoring: `backend/src/services/scoringService.js`

**Frontend:**
- Main Page: `frontend1/app/dashboard/coding-practice/page.jsx`
- Components: `frontend1/components/CodingPractice/`
- API Client: `frontend1/lib/codingPracticeAPI.js`

### Support

For issues or questions:
1. Check [CODING_PRACTICE_ARCHITECTURE.md](./CODING_PRACTICE_ARCHITECTURE.md)
2. Review logs in `backend/logs/`
3. Test individual services (Groq, Judge0, Database)
4. Verify all environment variables are set

---

**Setup Version:** 1.0.0  
**Last Updated:** January 20, 2026
