# KALKI Platform - Setup Guide

## 🚀 Complete Authentication Migration: Clerk → Supabase

### ✅ What's Been Completed

#### Frontend
- ✅ Created sign-in page (`/sign-in`) with email/password + OAuth
- ✅ Created sign-up page (`/sign-up`) with email/password + OAuth
- ✅ Created OAuth callback handler (`/auth/callback`)
- ✅ Removed all Clerk dependencies and references
- ✅ Created Supabase Auth context provider (`contexts/AuthContext.js`)
- ✅ Installed Supabase client libraries
- ✅ Updated root layout with AuthProvider
- ✅ Installed Tabler icons for auth UI
- ✅ Created `.env.example` with required environment variables

#### Backend
- ✅ Complete Express.js server setup
- ✅ JWT authentication middleware
- ✅ Supabase integration (RLS + Admin clients)
- ✅ OAuth endpoints for Google, GitHub, Microsoft/Azure
- ✅ Rate limiting (100 req/min general, 10 auth/15min)
- ✅ Error handling with Winston logging
- ✅ Request validation with Joi schemas
- ✅ Cloudinary and Convex configuration
- ✅ Created `.env.example` with all required variables

---

## 📋 Setup Instructions

### 1. Frontend Setup

#### Step 1: Install Dependencies (Already Done)
```bash
cd frontend1
npm install
```

#### Step 2: Configure Environment Variables
Create a `.env.local` file in `frontend1/`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_API_URL=https://kyorime.vercel.app/api
```

**How to get Supabase credentials:**
1. Go to https://supabase.com
2. Create a new project or select existing one
3. Go to Project Settings → API
4. Copy "Project URL" and "anon/public" key

#### Step 3: Configure OAuth Providers in Supabase

**Google OAuth:**
1. In Supabase Dashboard → Authentication → Providers
2. Enable Google provider
3. Create OAuth credentials at https://console.cloud.google.com/apis/credentials
4. Add authorized redirect URI: `https://your-project.supabase.co/auth/v1/callback`
5. Add authorized JavaScript origin: `https://kyorime-app.vercel.app` (development)
6. Copy Client ID and Secret to Supabase

**GitHub OAuth:**
1. Go to GitHub Settings → Developer settings → OAuth Apps
2. Create new OAuth App
3. Authorization callback URL: `https://your-project.supabase.co/auth/v1/callback`
4. Copy Client ID and Secret to Supabase

**Microsoft OAuth (Azure):**
1. Go to https://portal.azure.com
2. Azure Active Directory → App registrations → New registration
3. Redirect URI: `https://your-project.supabase.co/auth/v1/callback`
4. Copy Application (client) ID and create a client secret
5. Add to Supabase

#### Step 4: Run Frontend
```bash
npm run dev
```

Visit https://kyorime-app.vercel.app

---

### 2. Backend Setup

#### Step 1: Install Dependencies (Already Done)
```bash
cd backend
npm install
```

#### Step 2: Configure Environment Variables
Create a `.env` file in `backend/`:

```env
# Server
NODE_ENV=development
PORT=5000

# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-key-min-32-chars

# Convex
CONVEX_DEPLOYMENT_URL=https://your-deployment.convex.cloud

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Redis (optional)
REDIS_URL=redis://your-redis-host:6379

# CORS
FRONTEND_URL=https://kyorime-app.vercel.app

# Gemini AI
GEMINI_API_KEY=your-gemini-api-key
```

**Generate JWT secrets:**
```bash
# On Windows PowerShell:
[System.Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))

# Or use Node.js:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**Supabase Service Key:**
- Go to Supabase Project Settings → API
- Copy "service_role" key (keep this secret!)

**Cloudinary Setup:**
1. Go to https://cloudinary.com
2. Sign up or login
3. Dashboard shows Cloud Name, API Key, API Secret

**Convex Setup:**
1. Go to https://convex.dev
2. Create new project
3. Copy deployment URL

#### Step 3: Run Backend
```bash
npm run dev
```

Server runs on https://kyorime.vercel.app

---

### 3. Database Setup (Supabase)

#### Create Required Tables

Run this SQL in Supabase SQL Editor (Dashboard → SQL Editor):

```sql
-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  skills TEXT[],
  github_url TEXT,
  linkedin_url TEXT,
  website_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Users can read their own data
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Users can update their own data
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Function to handle user creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create user profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Scores table
CREATE TABLE public.scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  quiz_id UUID,
  score INTEGER NOT NULL,
  total_questions INTEGER NOT NULL,
  percentage DECIMAL(5,2),
  time_taken INTEGER, -- in seconds
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Readiness assessments table
CREATE TABLE public.readiness_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  assessment_type TEXT NOT NULL, -- 'technical', 'behavioral', 'full'
  overall_score INTEGER,
  technical_score INTEGER,
  behavioral_score INTEGER,
  strengths TEXT[],
  weaknesses TEXT[],
  recommendations TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Learning paths table
CREATE TABLE public.learning_paths (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  topics TEXT[],
  progress INTEGER DEFAULT 0, -- 0-100
  status TEXT DEFAULT 'in_progress', -- 'in_progress', 'completed', 'paused'
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

-- Competition records table
CREATE TABLE public.competition_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  competition_id UUID NOT NULL,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  rank INTEGER,
  score INTEGER,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quizzes table
CREATE TABLE public.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT,
  difficulty TEXT, -- 'easy', 'medium', 'hard'
  questions JSONB NOT NULL, -- Array of question objects
  time_limit INTEGER, -- in minutes
  created_by UUID REFERENCES public.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Competitions table
CREATE TABLE public.competitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  quiz_id UUID REFERENCES public.quizzes(id),
  max_participants INTEGER,
  status TEXT DEFAULT 'upcoming', -- 'upcoming', 'active', 'completed'
  prize_pool TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.readiness_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competition_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.competitions ENABLE ROW LEVEL SECURITY;

-- Create policies for each table (example for scores)
CREATE POLICY "Users can view own scores" ON public.scores
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own scores" ON public.scores
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Add similar policies for other tables...
```

---

### 4. Test Authentication

#### Test Sign Up
1. Go to https://kyorime-app.vercel.app/sign-up
2. Fill in details and create account
3. Should redirect to dashboard

#### Test Sign In
1. Go to https://kyorime-app.vercel.app/sign-in
2. Enter credentials
3. Should redirect to dashboard

#### Test OAuth
1. Click Google/GitHub/Microsoft button
2. Authorize the app
3. Should redirect to dashboard

---

## 🛠️ Available Auth Methods

### Frontend (useAuth hook)

```javascript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, session, loading, signUp, signIn, signInWithOAuth, signOut } = useAuth();

  // Email/Password Sign Up
  const handleSignUp = async () => {
    const { data, error } = await signUp(email, password, fullName);
  };

  // Email/Password Sign In
  const handleSignIn = async () => {
    const { data, error } = await signIn(email, password);
  };

  // OAuth Sign In
  const handleOAuth = async () => {
    const { error } = await signInWithOAuth('google'); // or 'github', 'azure'
  };

  // Sign Out
  const handleSignOut = async () => {
    await signOut();
  };

  return <div>{user ? `Hello ${user.email}` : 'Not logged in'}</div>;
}
```

### Backend API Endpoints

#### POST `/api/auth/register`
```json
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

#### POST `/api/auth/login`
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET `/api/auth/oauth/:provider`
- Providers: `google`, `github`, `azure`
- Redirects to OAuth provider

#### GET `/api/auth/oauth/callback`
- Handles OAuth callback
- Returns JWT tokens

#### POST `/api/auth/refresh`
```json
{
  "refreshToken": "your-refresh-token"
}
```

#### POST `/api/auth/logout`
```json
{
  "refreshToken": "your-refresh-token"
}
```

#### GET `/api/auth/me`
- Requires: `Authorization: Bearer <access_token>`
- Returns current user info

---

## 📁 Project Structure

```
KALKI/
├── frontend1/
│   ├── app/
│   │   ├── sign-in/
│   │   │   └── page.jsx          ✅ NEW: Email + OAuth login
│   │   ├── sign-up/
│   │   │   └── page.jsx          ✅ NEW: Email + OAuth signup
│   │   ├── auth/
│   │   │   └── callback/
│   │   │       └── page.jsx      ✅ NEW: OAuth callback handler
│   │   ├── dashboard/
│   │   │   ├── portfolio-builder/
│   │   │   ├── project-idea-generator/
│   │   │   └── ...
│   │   └── layout.js             ✅ UPDATED: AuthProvider wrapper
│   ├── contexts/
│   │   └── AuthContext.js        ✅ NEW: Supabase auth context
│   ├── lib/
│   │   └── supabase.js           ✅ NEW: Supabase client
│   ├── middleware.js             ✅ UPDATED: Removed Clerk
│   ├── .env.example              ✅ NEW
│   └── package.json              ✅ UPDATED: No Clerk
│
└── backend/
    ├── src/
    │   ├── config/
    │   │   ├── supabase.js       ✅ Supabase clients
    │   │   ├── cloudinary.js     ✅ Media storage
    │   │   ├── convex.js         ✅ Real-time DB
    │   │   └── index.js
    │   ├── controllers/
    │   │   └── auth.controller.js ✅ Complete auth logic
    │   ├── middleware/
    │   │   ├── auth.js           ✅ JWT verification
    │   │   ├── rateLimiter.js    ✅ Rate limiting
    │   │   ├── errorHandler.js   ✅ Error handling
    │   │   └── validation.js     ✅ Request validation
    │   ├── routes/
    │   │   └── auth.routes.js    ✅ Auth endpoints
    │   ├── utils/
    │   │   ├── logger.js         ✅ Winston logging
    │   │   ├── response.js       ✅ API responses
    │   │   └── validators.js     ✅ Joi schemas
    │   └── server.js             ✅ Express app
    ├── .env.example              ✅ NEW
    ├── .gitignore                ✅ NEW
    └── package.json              ✅ All dependencies
```

---

## 🔐 Security Features

- ✅ JWT tokens with 24h access + 7d refresh
- ✅ Bcrypt password hashing
- ✅ Rate limiting (3 levels)
- ✅ Helmet.js security headers
- ✅ CORS protection
- ✅ Row Level Security (RLS) in Supabase
- ✅ Environment variable validation
- ✅ Request validation with Joi
- ✅ Winston logging for audit trails

---

## 🚧 Next Steps

### Immediate
1. ✅ Create `.env.local` in frontend with Supabase keys
2. ✅ Create `.env` in backend with all credentials
3. ✅ Run SQL to create database tables
4. ✅ Test authentication flow

### Phase 2 - Backend Controllers
- [ ] User profile management (GET, UPDATE)
- [ ] Quiz CRUD operations
- [ ] Score tracking and analytics
- [ ] Readiness assessment logic
- [ ] Learning path management
- [ ] Competition system
- [ ] Leaderboard aggregation
- [ ] File upload (Cloudinary)

### Phase 3 - Real-time Features (Convex)
- [ ] Set up Convex project
- [ ] Define schemas (leaderboard, competitions, chat, presence)
- [ ] Create mutations and queries
- [ ] WebSocket server with Socket.io
- [ ] Live competition updates
- [ ] Real-time chat
- [ ] User presence tracking

### Phase 4 - Frontend Integration
- [ ] Connect pages to backend API
- [ ] Protected route middleware
- [ ] User dashboard with profile
- [ ] Quiz interface with backend
- [ ] Competition pages
- [ ] Real-time leaderboard
- [ ] Chat UI

---

## 🐛 Troubleshooting

### "Supabase URL/Key not found"
- Make sure `.env.local` exists in `frontend1/`
- Check variable names start with `NEXT_PUBLIC_`
- Restart dev server after creating env file

### "Cannot find module '@/contexts/AuthContext'"
- Make sure `contexts/AuthContext.js` exists
- Check `jsconfig.json` or `tsconfig.json` has correct path mapping

### OAuth redirects not working
- Verify callback URL in OAuth provider settings matches: `https://your-project.supabase.co/auth/v1/callback`
- Check Supabase dashboard has correct Client ID and Secret
- Ensure frontend callback page exists at `/auth/callback`

### Backend won't start
- Check all required env variables are set
- Verify port 5000 is not in use: `netstat -ano | findstr :5000`
- Check Supabase/Cloudinary/Convex credentials are valid

---

## 📚 Documentation Links

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Express.js Guide](https://expressjs.com/en/guide/routing.html)
- [Convex Docs](https://docs.convex.dev)
- [Cloudinary Node.js SDK](https://cloudinary.com/documentation/node_integration)

---

**Status: ✅ Auth Migration Complete | Ready for Phase 2**
