# 🏆 Competition System - Complete Redesign Plan

## 📋 Executive Summary

**Problem**: Current implementation lacks proper communication flow between admin and students. No registration system, no notifications, no participant management.

**Solution**: Complete competition lifecycle management with registration, real-time updates, announcements, and comprehensive analytics.

---

## 🎯 Core Requirements

### Admin Side Requirements
1. **Create & Configure Competitions**
   - Set competition details (title, description, rules, prizes)
   - Configure sections (Aptitude, Coding, Verbal, etc.)
   - AI-generate questions for each section
   - Set dates, duration, eligibility criteria
   - Set max participants limit

2. **Manage Competition Lifecycle**
   - Draft → Open for Registration → Active → Completed → Results Published
   - Auto-transition based on dates
   - Manual override capabilities

3. **Participant Management**
   - View registered students
   - See registration statistics
   - Export participant lists
   - Remove/block participants if needed
   - Send bulk notifications

4. **Communication**
   - Send announcements to all participants
   - Send reminders before competition starts
   - Notify about results
   - Post competition updates

5. **Analytics & Monitoring**
   - Real-time participation tracking
   - Live leaderboard during competition
   - Performance analytics after completion
   - Export results as CSV/PDF

6. **Results Management**
   - Auto-calculate rankings
   - Manual adjustment if needed
   - Declare winners
   - Publish results with leaderboard

### Student Side Requirements

1. **Competition Discovery**
   - Browse all competitions (upcoming, active, completed)
   - Filter by type, difficulty, date
   - Search competitions
   - View detailed competition info

2. **Registration System**
   - Register for upcoming competitions
   - View registration confirmation
   - See registered competitions list
   - Cancel registration (before competition starts)

3. **Pre-Competition**
   - View competition details, rules, prizes
   - See countdown timer
   - Receive reminder notifications
   - View participant count

4. **During Competition**
   - Start competition (only if registered)
   - Submit answers section-wise
   - Auto-save progress
   - Timer with warnings
   - Limited attempts (if configured)

5. **Post-Competition**
   - View submission status
   - See results when published
   - View leaderboard and ranking
   - Download participation certificate
   - See detailed performance report

6. **Notifications**
   - Email/In-app notifications for:
     - Registration confirmation
     - Competition starting soon (24h, 1h before)
     - Competition live now
     - Results published
     - Admin announcements

---

## 🗄️ Database Schema Updates

### New Tables

```sql
-- Competition Registrations
CREATE TABLE competition_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(20) DEFAULT 'registered', -- registered, cancelled, participated, disqualified
    cancelled_at TIMESTAMP WITH TIME ZONE,
    cancellation_reason TEXT,
    UNIQUE(competition_id, user_id)
);

-- Competition Announcements
CREATE TABLE competition_announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    created_by UUID NOT NULL, -- admin user id
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    priority VARCHAR(20) DEFAULT 'normal' -- low, normal, high, urgent
);

-- User Notifications
CREATE TABLE user_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- registration_confirmed, reminder, competition_live, results_published, announcement
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP WITH TIME ZONE
);

-- Competition Results (for final rankings)
CREATE TABLE competition_results (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    competition_id UUID REFERENCES competitions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    rank INTEGER NOT NULL,
    total_score INTEGER NOT NULL,
    time_taken INTEGER, -- in seconds
    accuracy_percentage DECIMAL(5,2),
    percentile DECIMAL(5,2),
    is_winner BOOLEAN DEFAULT false,
    prize_info TEXT,
    certificate_url TEXT,
    published_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(competition_id, user_id)
);

-- Indexes
CREATE INDEX idx_registrations_comp_id ON competition_registrations(competition_id);
CREATE INDEX idx_registrations_user_id ON competition_registrations(user_id);
CREATE INDEX idx_registrations_status ON competition_registrations(status);
CREATE INDEX idx_announcements_comp_id ON competition_announcements(competition_id);
CREATE INDEX idx_notifications_user_id ON user_notifications(user_id);
CREATE INDEX idx_notifications_unread ON user_notifications(user_id, is_read);
CREATE INDEX idx_results_comp_id ON competition_results(competition_id);
CREATE INDEX idx_results_rank ON competition_results(competition_id, rank);
```

### Updated Tables

```sql
-- Update competitions table
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS rules TEXT;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS eligibility_criteria TEXT;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS prizes JSONB; -- {1st: "...", 2nd: "...", 3rd: "..."}
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS max_participants INTEGER;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS registration_start_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS registration_end_date TIMESTAMP WITH TIME ZONE;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS banner_image_url TEXT;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS difficulty_level VARCHAR(20); -- Easy, Medium, Hard
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT false;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS allow_late_submission BOOLEAN DEFAULT false;
ALTER TABLE competitions ADD COLUMN IF NOT EXISTS results_published_at TIMESTAMP WITH TIME ZONE;

-- Update competition_questions table
ALTER TABLE competition_questions ADD COLUMN IF NOT EXISTS points INTEGER DEFAULT 1;
ALTER TABLE competition_questions ADD COLUMN IF NOT EXISTS negative_marking DECIMAL(3,2) DEFAULT 0;

-- Update competition_submissions table
ALTER TABLE competition_submissions ADD COLUMN IF NOT EXISTS started_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE competition_submissions ADD COLUMN IF NOT EXISTS last_saved_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE competition_submissions ADD COLUMN IF NOT EXISTS attempt_number INTEGER DEFAULT 1;
```

---

## 🔄 Competition Lifecycle States

```
1. DRAFT → Admin is creating/editing
2. REGISTRATION_OPEN → Students can register
3. REGISTRATION_CLOSED → No more registrations, but hasn't started
4. ACTIVE → Competition is live
5. COMPLETED → Time ended, submissions closed
6. GRADING → Admin reviewing/calculating results
7. RESULTS_PUBLISHED → Final rankings available
8. ARCHIVED → Old competitions
```

### Auto-Transitions
- DRAFT → REGISTRATION_OPEN (when registration_start_date reached)
- REGISTRATION_OPEN → REGISTRATION_CLOSED (when registration_end_date reached)
- REGISTRATION_CLOSED → ACTIVE (when start_date reached)
- ACTIVE → COMPLETED (when end_date reached)

### Manual Transitions (Admin only)
- DRAFT → REGISTRATION_OPEN (publish early)
- ACTIVE → COMPLETED (end early)
- COMPLETED → GRADING → RESULTS_PUBLISHED

---

## 📡 API Endpoints

### Student Endpoints

```javascript
// Competition Discovery
GET    /api/competitions/public                    // List all competitions (with filters)
GET    /api/competitions/:id/details               // Get competition details
GET    /api/competitions/featured                  // Get featured competitions

// Registration
POST   /api/competitions/:id/register              // Register for competition
DELETE /api/competitions/:id/register              // Cancel registration
GET    /api/competitions/my-registrations          // Get user's registered competitions

// Participation
POST   /api/competitions/:id/start                 // Start competition (validates registration)
POST   /api/competitions/:id/submit                // Submit final answers
POST   /api/competitions/:id/save-progress         // Auto-save during competition
GET    /api/competitions/:id/my-submission         // Get user's submission

// Results
GET    /api/competitions/:id/results               // Get published results
GET    /api/competitions/:id/leaderboard           // Get leaderboard
GET    /api/competitions/:id/my-result             // Get user's result
GET    /api/competitions/:id/certificate           // Download certificate

// Notifications
GET    /api/notifications                          // Get user notifications
PATCH  /api/notifications/:id/read                 // Mark as read
PATCH  /api/notifications/read-all                 // Mark all as read
```

### Admin Endpoints

```javascript
// Competition Management
POST   /api/admin/competitions                     // Create competition
PUT    /api/admin/competitions/:id                 // Update competition
DELETE /api/admin/competitions/:id                 // Delete competition
GET    /api/admin/competitions                     // List all (with detailed stats)
GET    /api/admin/competitions/:id                 // Get competition details

// Question Management
POST   /api/admin/competitions/:id/sections/:sectionId/generate    // Generate questions
PUT    /api/admin/competitions/:id/questions/:qId                  // Edit question
DELETE /api/admin/competitions/:id/questions/:qId                  // Delete question

// Lifecycle Management
PATCH  /api/admin/competitions/:id/publish         // DRAFT → REGISTRATION_OPEN
PATCH  /api/admin/competitions/:id/close-registration // Force close registration
PATCH  /api/admin/competitions/:id/start           // Force start (override date)
PATCH  /api/admin/competitions/:id/end             // Force end
PATCH  /api/admin/competitions/:id/publish-results // COMPLETED → RESULTS_PUBLISHED

// Participant Management
GET    /api/admin/competitions/:id/registrations   // Get all registered users
GET    /api/admin/competitions/:id/submissions     // Get all submissions
DELETE /api/admin/competitions/:id/registrations/:userId  // Remove participant
POST   /api/admin/competitions/:id/disqualify/:userId     // Disqualify participant

// Communication
POST   /api/admin/competitions/:id/announcements   // Post announcement
GET    /api/admin/competitions/:id/announcements   // Get announcements
DELETE /api/admin/competitions/:id/announcements/:announcementId

// Analytics
GET    /api/admin/competitions/:id/analytics       // Get detailed analytics
GET    /api/admin/competitions/:id/export          // Export results as CSV

// Results Management
POST   /api/admin/competitions/:id/calculate-results   // Calculate rankings
PUT    /api/admin/competitions/:id/results/:userId     // Manually adjust score/rank
POST   /api/admin/competitions/:id/declare-winners     // Mark winners
```

---

## 🎨 UI/UX Flow

### Student Flow

```
1. Browse Competitions Page
   ├─ Tabs: [Upcoming] [Ongoing] [Past] [My Registrations]
   ├─ Filters: Type, Difficulty, Date
   └─ Cards showing: Title, Type, Status, Participants, Dates

2. Competition Details Page
   ├─ Banner Image
   ├─ Title, Description, Status Badge
   ├─ Key Info: Dates, Duration, Participants Count/Limit
   ├─ Prizes Section
   ├─ Rules & Eligibility
   ├─ Sections Overview (question count, marks)
   ├─ Leaderboard (if results published)
   └─ Action Button:
       → "Register Now" (if registration open)
       → "Start Competition" (if active & registered)
       → "View Results" (if completed)
       → "Registered ✓" (if already registered, show cancel option)

3. During Competition
   ├─ Full-screen mode (optional)
   ├─ Timer (top-right, red when <5 min)
   ├─ Section tabs
   ├─ Question navigator (grid showing answered/unanswered)
   ├─ Monaco Editor for coding questions
   ├─ Auto-save every 30 seconds
   ├─ Submit button (confirmation dialog)
   └─ Warning before time ends

4. After Competition
   ├─ "Submitted Successfully" confirmation
   ├─ Show submission time
   ├─ Wait for results message
   └─ View leaderboard (after published)
```

### Admin Flow

```
1. Competitions Dashboard
   ├─ Stats Cards: Total, Active, Draft, Completed
   ├─ Quick Actions: Create New, View All
   └─ Recent Competitions Table

2. Create Competition Wizard
   Step 1: Basic Info
   ├─ Title, Description, Banner Upload
   ├─ Type, Difficulty Level
   ├─ Prizes (1st, 2nd, 3rd)
   └─ Rules & Eligibility

   Step 2: Schedule & Limits
   ├─ Registration Dates
   ├─ Competition Dates
   ├─ Max Participants
   └─ Allow Late Submission (toggle)

   Step 3: Add Sections
   ├─ Section Type (Coding/Aptitude/Verbal/Logical)
   ├─ Question Count
   ├─ Difficulty (Easy/Medium/Hard/Mixed)
   ├─ Duration (minutes)
   ├─ Topics (comma-separated)
   └─ [Add More Section] button

   Step 4: Generate Questions (AI)
   ├─ For each section: [Generate Questions] button
   ├─ Show generated questions preview
   ├─ Edit/Delete individual questions
   └─ Regenerate if needed

   Step 5: Review & Publish
   ├─ Preview entire competition
   ├─ Save as Draft or Publish

3. Manage Competition Page (/admin/competitions/:id)
   Tabs:
   ├─ Overview
   │  ├─ Edit Details
   │  ├─ Status Controls (Publish/End/Close Registration)
   │  └─ Key Metrics
   │
   ├─ Registrations
   │  ├─ Search/Filter participants
   │  ├─ Export list
   │  ├─ Remove/Disqualify actions
   │  └─ Send bulk notification
   │
   ├─ Submissions (during/after)
   │  ├─ Real-time submission count
   │  ├─ View individual submissions
   │  └─ Monitor live progress
   │
   ├─ Questions
   │  ├─ View all questions by section
   │  ├─ Edit questions
   │  └─ Regenerate section
   │
   ├─ Announcements
   │  ├─ Create new announcement
   │  ├─ Priority level
   │  └─ Send to all participants
   │
   ├─ Results
   │  ├─ Calculate Rankings button (COMPLETED state)
   │  ├─ Edit scores manually
   │  ├─ Declare winners
   │  ├─ Publish results
   │  └─ Export results
   │
   └─ Analytics
      ├─ Participation chart
      ├─ Score distribution
      ├─ Section-wise performance
      └─ Top performers

4. Live Monitoring (during active competition)
   ├─ Real-time participants count
   ├─ Submissions count
   ├─ Average time spent
   └─ Live leaderboard (optional)
```

---

## 🔔 Notification System

### Notification Types

```javascript
const NOTIFICATION_TYPES = {
  REGISTRATION_CONFIRMED: 'registration_confirmed',
  COMPETITION_REMINDER_24H: 'competition_reminder_24h',
  COMPETITION_REMINDER_1H: 'competition_reminder_1h',
  COMPETITION_LIVE: 'competition_live',
  COMPETITION_ENDING_SOON: 'competition_ending_soon',
  RESULTS_PUBLISHED: 'results_published',
  ADMIN_ANNOUNCEMENT: 'admin_announcement',
  REGISTRATION_CANCELLED: 'registration_cancelled',
  DISQUALIFIED: 'disqualified',
  WINNER_ANNOUNCEMENT: 'winner_announcement'
};
```

### Notification Channels
1. **In-app notifications** (bell icon in navbar)
2. **Email notifications** (optional, configurable by user)
3. **WebSocket real-time updates** (when user is online)

### Implementation
- Background job (cron) checks upcoming competitions and sends reminders
- Instant notifications on actions (register, publish results, etc.)
- Notification center component in student dashboard

---

## 🚀 Implementation Priority

### Phase 1: Core Registration System (Week 1)
- [ ] Database schema updates
- [ ] Registration API endpoints
- [ ] Student registration UI
- [ ] Admin view registrations

### Phase 2: Enhanced Competition Management (Week 2)
- [ ] Competition detail page enhancements
- [ ] Status lifecycle automation
- [ ] Admin competition management UI
- [ ] Question editing capabilities

### Phase 3: Communication System (Week 3)
- [ ] Announcements feature
- [ ] Notification system
- [ ] Email integration
- [ ] Notification center UI



### Phase 5: Polish & Optimization
- [ ] Real-time updates (WebSocket)
- [ ] Advanced analytics
- [ ] Mobile responsive improvements
- [ ] Performance optimization

---

## 📊 Success Metrics

1. **Registration Rate**: % of users who register vs view
2. **Participation Rate**: % of registered users who actually participate
3. **Completion Rate**: % of participants who submit
4. **Time-to-Complete**: Average time taken
5. **User Satisfaction**: Post-competition feedback scores
6. **Admin Efficiency**: Time to create and manage competitions

---

## 🔒 Security Considerations

1. **Registration Validation**: Check eligibility, max participants
2. **Start Competition Validation**: Only registered users can start
3. **Submission Validation**: Check time limits, prevent multiple submissions
4. **Admin Authorization**: Proper role checks for all admin actions
5. **Question Security**: Don't expose correct answers in API until results published
6. **Rate Limiting**: Prevent spam registrations/submissions
7. **Audit Logs**: Track all admin actions on competitions

---

## 🎯 Next Steps

1. Get approval on this design
2. Update database schema
3. Implement registration system (Phase 1)
4. Create admin UI for participant management
5. Build notification system
6. Test end-to-end flow

---

**This redesign provides a complete, production-ready competition system with proper communication, management, and user experience.**
