# 🎯 Placement Officer Portal - Quick Reference Guide

## 📋 Overview at a Glance

| Aspect | Details |
|--------|---------|
| **Purpose** | Dedicated portal for Training & Placement Officers (TPOs) |
| **Constraint** | **ONE COLLEGE = ONE OFFICER** (1:1 Relationship) |
| **Access Level** | College-specific data only |
| **Tech Stack** | Next.js + Express.js + PostgreSQL (Supabase) |
| **Port** | TBD (Separate from admin) |

---

## 🗄️ Database Tables (New)

### 1. **placement_officers**
```
Primary Keys: id, auth_user_id
UNIQUE: college_name, email
Key Columns: full_name, email, college_name, status, permissions
```

### 2. **placement_drives**
```
Links: placement_officer_id → placement_officers.id
Key Columns: title, drive_type, status, eligible_branches, min_cgpa
```

### 3. **student_performance_analytics**
```
Links: user_id, placement_officer_id
Cached Data: scores, competition counts, placement status
```

### 4. **officer_activity_logs**
```
Tracks: All officer actions for audit trail
```

---

## 🎨 Portal Structure

```
/placement-officer/
├── login                        # Auth
├── dashboard                    # Home with stats
├── students                     # Manage students
│   └── [studentId]              # Individual profile
├── competitions                 # View competitions
│   └── [compId]/registrations   # College-specific data
├── placement-drives             # Manage drives
│   ├── create                   # New drive
│   └── [driveId]                # Drive details
├── analytics                    # Charts & metrics
├── reports                      # Generate reports
├── communications               # Announcements & emails
└── settings                     # Profile & preferences
```

---

## 🔑 Key Features

### ✅ Must-Have (Phase 1)
1. **Authentication**: Login, JWT, Password Reset
2. **Dashboard**: Stats cards, charts, recent activity
3. **Student List**: View all college students with filters
4. **Student Profile**: Detailed view with performance metrics
5. **Competition Tracking**: View college participation & results
6. **Basic Reports**: Export student data as CSV/PDF

### ⭐ Important (Phase 2)
1. **Placement Drives**: Create, manage, track internal drives
2. **Advanced Analytics**: Performance trends, comparisons
3. **Communications**: Send announcements to students
4. **Custom Reports**: Build & schedule reports

### 🚀 Nice-to-Have (Phase 3)
1. **Real-time Notifications**: Push updates
2. **Bulk Actions**: Mass operations on students
3. **Email Campaigns**: Template-based emails
4. **Mobile Responsive**: Full mobile support

---

## 🔐 Security Features

| Feature | Implementation |
|---------|----------------|
| **Authentication** | JWT with refresh tokens |
| **Authorization** | Role + College-based filtering |
| **Data Access** | RLS policies in Supabase |
| **Rate Limiting** | 5 login attempts / 15 min |
| **Audit Logs** | All actions logged |
| **API Security** | Input validation, CSRF protection |

---

## 📊 Core Metrics

### Dashboard KPIs
- Total Students (from college)
- Active Students (last 30 days)
- Average Performance Score
- Total Competitions Participated
- Placement Rate (%)
- Average Package (LPA)

### Student Metrics
- Job Readiness Score
- Coding Practice Score
- Competition Wins
- Course Completion Rate
- Last Active Date

### Placement Metrics
- Placed / Seeking / Total
- Company-wise Distribution
- Package Distribution
- Branch-wise Placement Rate

---

## 🛠️ API Endpoint Summary

```
Authentication:
POST   /api/placement-officer/auth/login
POST   /api/placement-officer/auth/logout
POST   /api/placement-officer/auth/refresh-token

Dashboard:
GET    /api/placement-officer/dashboard/stats
GET    /api/placement-officer/dashboard/recent-activity

Students:
GET    /api/placement-officer/students
GET    /api/placement-officer/students/:id
GET    /api/placement-officer/students/:id/performance
POST   /api/placement-officer/students/export

Competitions:
GET    /api/placement-officer/competitions
GET    /api/placement-officer/competitions/:id/registrations

Drives:
GET    /api/placement-officer/drives
POST   /api/placement-officer/drives
GET    /api/placement-officer/drives/:id
PATCH  /api/placement-officer/drives/:id
DELETE /api/placement-officer/drives/:id

Analytics:
GET    /api/placement-officer/analytics/performance
GET    /api/placement-officer/analytics/placement-stats

Reports:
POST   /api/placement-officer/reports/generate
GET    /api/placement-officer/reports/:id/download

Communications:
POST   /api/placement-officer/communications/announcements
POST   /api/placement-officer/communications/emails
```

---

## 🎨 Design Tokens

```css
/* Colors */
--tpo-primary: #2563EB;       /* Blue */
--tpo-secondary: #10B981;     /* Green */
--tpo-accent: #F59E0B;        /* Amber */
--tpo-bg: #0F172A;            /* Dark */

/* Spacing */
--spacing-sm: 0.5rem;
--spacing-md: 1rem;
--spacing-lg: 2rem;

/* Typography */
--font-heading: 'Inter', sans-serif;
--font-body: 'Inter', sans-serif;
--font-mono: 'JetBrains Mono', monospace;
```

---

## 🔄 Data Flow

```
1. Officer Logs In
   ↓
2. JWT Token Generated (includes: officer_id, college_name)
   ↓
3. Dashboard Loads → API Call with Token
   ↓
4. Backend Verifies Token → Extracts college_name
   ↓
5. Database Query Filtered by college_name
   ↓
6. Returns College-Specific Data Only
   ↓
7. Frontend Displays Data
```

---

## 🧪 Testing Checklist

### Functional Testing
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (should fail)
- [ ] Dashboard loads with correct stats
- [ ] Student list shows only college students
- [ ] Student profile displays complete data
- [ ] Competition registrations filtered by college
- [ ] Create placement drive
- [ ] Export report generates correctly
- [ ] Send announcement to students
- [ ] Change password
- [ ] Logout

### Security Testing
- [ ] Cannot access other college's data
- [ ] JWT expiry works correctly
- [ ] Refresh token mechanism works
- [ ] Rate limiting prevents brute force
- [ ] SQL injection prevented
- [ ] XSS attacks prevented
- [ ] CSRF protection works

### Performance Testing
- [ ] Dashboard loads < 2 seconds
- [ ] Student list with 500+ students loads smoothly
- [ ] Report generation < 5 seconds
- [ ] API response times < 500ms
- [ ] No memory leaks

---

## 📝 Common Queries

### Get All Students for an Officer
```sql
SELECT u.*, p.*, a.*
FROM user_profiles u
JOIN placement_officers po ON u.college_name = po.college_name
LEFT JOIN student_performance_analytics a ON u.id = a.user_id
WHERE po.id = $1
ORDER BY u.full_name;
```

### Get Competition Stats for College
```sql
SELECT 
    c.id, c.title, c.type,
    COUNT(DISTINCT cr.user_id) as registrations,
    AVG(cres.total_score) as avg_score,
    MAX(cres.total_score) as max_score
FROM competitions c
LEFT JOIN competition_registrations cr ON c.id = cr.competition_id
LEFT JOIN competition_results cres ON cr.id = cres.registration_id
LEFT JOIN user_profiles u ON cr.user_id = u.id
WHERE u.college_name = $1
GROUP BY c.id;
```

### Get Placement Statistics
```sql
SELECT 
    COUNT(*) as total_students,
    COUNT(CASE WHEN placement_status = 'placed' THEN 1 END) as placed_count,
    AVG(CASE WHEN placement_status = 'placed' THEN package_lpa END) as avg_package,
    MAX(package_lpa) as highest_package
FROM student_performance_analytics
WHERE placement_officer_id = $1;
```

---

## 🚀 Deployment Checklist

### Backend
- [ ] Create new routes in `backend/src/routes/placementOfficerRoutes.js`
- [ ] Create controllers in `backend/src/controllers/placementOfficerController.js`
- [ ] Create middleware in `backend/src/middleware/officerAuth.js`
- [ ] Run database migrations
- [ ] Update environment variables
- [ ] Test all endpoints with Postman
- [ ] Deploy to production server

### Frontend
- [ ] Initialize Next.js app in `/placement-officer` folder
- [ ] Set up authentication context
- [ ] Create all pages as per structure
- [ ] Implement API client
- [ ] Test responsiveness
- [ ] Build production bundle
- [ ] Deploy to Vercel

### Database
- [ ] Run migration scripts
- [ ] Create indexes
- [ ] Set up RLS policies
- [ ] Insert sample placement officer
- [ ] Test data access restrictions
- [ ] Set up automated backups

---

## 🎯 Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Load Time** | < 2 seconds | Lighthouse |
| **API Response** | < 500ms | API monitoring |
| **Uptime** | 99.9% | Monitoring service |
| **User Adoption** | 80% officers use weekly | Analytics |
| **Report Generation** | < 5 seconds | Performance tests |
| **Mobile Score** | > 90 | Lighthouse/PageSpeed |

---

## 🆘 Troubleshooting

### Issue: Officer cannot see any students
**Solution**: 
1. Check if `college_name` in `placement_officers` matches `college_name` in `user_profiles`
2. Verify JWT token includes correct `college_name`
3. Check database RLS policies

### Issue: Dashboard stats showing zero
**Solution**: 
1. Check if `student_performance_analytics` table is populated
2. Run analytics cron job manually
3. Verify database queries are filtering correctly

### Issue: Cannot create placement drive
**Solution**: 
1. Check form validation
2. Verify officer has `manage_drives` permission
3. Check backend logs for errors

---

## 📚 Related Documents

- [Complete Comprehensive Plan](./PLACEMENT_OFFICER_COMPREHENSIVE_PLAN.md)
- [Architecture Diagram](./placement_officer_architecture.puml)
- [Admin Panel Documentation](./admin/ADMIN_PANEL_IMPLEMENTATION.md)
- [System Architecture](./ARCHITECTURE.md)
- [SRS Document](./SRS.md)

---

**Quick Reference Version**: 1.0  
**Last Updated**: February 22, 2026  
**Next Update**: After Phase 1 completion
