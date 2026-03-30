# Competition System Testing Guide

## Overview
This guide outlines the steps to test the newly implemented competition registration system.

## Prerequisites
1. Backend server running on port 5000
2. Frontend running on port 3000
3. Admin panel running on port 3001
4. Database migration applied

## Phase 1: Database Setup

### Step 1: Apply Migration
```sql
-- Run the migration script in Supabase SQL Editor
-- File: backend/database/competition_registration_schema.sql
```

### Step 2: Verify Tables Created
Check that the following tables exist:
- `competition_registrations`
- `competition_announcements`
- `user_notifications`
- `competition_results`

### Step 3: Verify RLS Policies
Ensure Row Level Security policies are active on all new tables.

---

## Phase 2: Student-Side Testing

### Test 1: Browse Competitions
**URL**: `https://kyorime-app.vercel.app/dashboard/quizes-comp`
**Steps**:
1. Click on "Competitions" tab
2. Verify competitions are displayed with:
   - Status badges (Registration Open, Live, Completed, etc.)
   - Type badges (Coding, Aptitude, etc.)
   - Registration button (if eligible)
   - Participant count
   - Date information
3. Test tab navigation (All, Registration Open, Live, Completed, My Registrations)
4. Test search functionality
5. Test type filter dropdown

**Expected Results**:
- ✅ All competitions load successfully
- ✅ Status badges show correct states
- ✅ Registration buttons appear only for eligible competitions
- ✅ Filters and search work correctly

---

### Test 2: Register for Competition
**Steps**:
1. Find a competition with "Registration Open" status
2. Click "Register Now" button
3. Verify loading state appears
4. Check for success toast notification
5. Verify button changes to "Cancel Registration"
6. Verify participant count increases

**Expected Results**:
- ✅ Registration succeeds without errors
- ✅ UI updates immediately
- ✅ Success message displays
- ✅ Button state changes appropriately

---

### Test 3: Cancel Registration
**Steps**:
1. Find a competition you're registered for
2. Click "Cancel Registration" button
3. Verify loading state
4. Check for success toast
5. Verify button changes back to "Register Now"
6. Verify participant count decreases

**Expected Results**:
- ✅ Cancellation succeeds
- ✅ UI updates correctly
- ✅ Participant count updates

---

### Test 4: View "My Registrations" Tab
**Steps**:
1. Click "My Registrations" tab in competitions list
2. Verify only registered competitions show
3. Check registration status is displayed

**Expected Results**:
- ✅ Only user's registered competitions appear
- ✅ Correct registration info displayed

---

### Test 5: Notification Bell
**Location**: Sidebar (when open)
**Steps**:
1. Open sidebar
2. Locate notification bell icon
3. Click to open dropdown
4. Verify notifications appear
5. Test "Mark as Read" on individual notifications
6. Test "Mark All as Read"
7. Verify unread count badge updates
8. Click on a notification to navigate to competition

**Expected Results**:
- ✅ Notifications load correctly
- ✅ Bell shows correct unread count
- ✅ Mark as read functionality works
- ✅ Navigation from notification works
- ✅ Auto-refresh every 30 seconds

---

### Test 6: Registration Restrictions
**Test Cases**:

**A. Already Registered**
- Try to register twice for same competition
- Expected: Error toast "Already registered"

**B. Competition Full**
- Register for competition at max capacity
- Expected: Error toast "Competition is full"

**C. Registration Closed**
- Try to register for competition past registration end date
- Expected: Registration button disabled or not shown

**D. Competition Started**
- Try to cancel registration after competition start time
- Expected: Error "Cannot cancel after competition has started"

---

## Phase 3: Admin-Side Testing

### Test 1: View Competition Registrations
**URL**: `https://kyorime-tnze.vercel.app/competitions/[compId]`
**Steps**:
1. Login to admin panel
2. Navigate to competitions list
3. Click on a competition
4. Click "View Registrations" button
5. Verify registrations table displays

**Expected Results**:
- ✅ Registrations page loads
- ✅ Table shows all registrants
- ✅ Student info displayed correctly (name, email, college, roll number)

---

### Test 2: Search Registrations
**Steps**:
1. On registrations page, use search bar
2. Search by name
3. Search by email
4. Verify results filter correctly

**Expected Results**:
- ✅ Search filters results in real-time
- ✅ Case-insensitive search works
- ✅ Multiple fields are searchable

---

### Test 3: Filter by Status
**Steps**:
1. Use status dropdown filter
2. Select "Registered"
3. Select "Cancelled"
4. Select "Participated"
5. Select "All Status"

**Expected Results**:
- ✅ Each filter shows only relevant registrations
- ✅ "All Status" shows everything

---

### Test 4: Export to CSV
**Steps**:
1. Click "Export CSV" button
2. Verify file downloads
3. Open CSV file
4. Check data completeness

**Expected Results**:
- ✅ CSV file downloads successfully
- ✅ Contains all registration data
- ✅ Headers correctly labeled
- ✅ Data properly formatted

---

### Test 5: Pagination
**Steps**:
1. Navigate to competition with >50 registrations
2. Verify pagination controls appear
3. Click "Next" page
4. Click "Previous" page
5. Verify page count is correct

**Expected Results**:
- ✅ Pagination appears when needed
- ✅ Page navigation works
- ✅ Correct item counts displayed

---

## Phase 4: Backend API Testing

### API Endpoint Tests

#### 1. Register for Competition
```bash
POST /api/competitions/:id/register
Authorization: Bearer <token>

Expected Response:
{
  "success": true,
  "message": "Successfully registered for competition",
  "data": { ...registration... }
}
```

#### 2. Cancel Registration
```bash
DELETE /api/competitions/:id/register
Authorization: Bearer <token>

Expected Response:
{
  "success": true,
  "message": "Registration cancelled successfully"
}
```

#### 3. Get My Registrations
```bash
GET /api/competitions/my-registrations
Authorization: Bearer <token>

Expected Response:
{
  "success": true,
  "data": [...]
}
```

#### 4. Check Registration Status
```bash
GET /api/competitions/:id/registration-status
Authorization: Bearer <token>

Expected Response:
{
  "success": true,
  "isRegistered": true
}
```

#### 5. Get Notifications
```bash
GET /api/notifications
Authorization: Bearer <token>

Expected Response:
{
  "success": true,
  "data": [...],
  "unreadCount": 5
}
```

#### 6. Get Competition Registrations (Admin)
```bash
GET /api/competitions/:id/admin/registrations?status=registered&search=john&limit=50&offset=0
Authorization: Bearer <admin-token>

Expected Response:
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 150,
    "limit": 50,
    "offset": 0
  }
}
```

---

## Phase 5: Edge Cases & Error Handling

### Test Scenario 1: Server Error
- Disconnect backend
- Try to register
- Expected: Error toast "Failed to register"

### Test Scenario 2: Invalid Token
- Use expired/invalid JWT
- Expected: Redirect to login or error message

### Test Scenario 3: Missing Competition
- Access registrations for non-existent competition ID
- Expected: 404 error or "Competition not found"

### Test Scenario 4: Concurrent Registrations
- Multiple users register simultaneously for limited spots
- Expected: Proper handling of race conditions, accurate count

### Test Scenario 5: Network Timeout
- Simulate slow network
- Expected: Loading states show, timeout handled gracefully

---

## Phase 6: UI/UX Testing

### Visual Testing
- ✅ All buttons styled consistently
- ✅ Loading spinners appear during async operations
- ✅ Toast notifications position correctly
- ✅ Status badges use correct colors
- ✅ Tables responsive on mobile
- ✅ Dropdown menus close when clicking outside
- ✅ Hover states work on interactive elements

### Accessibility Testing
- ✅ Keyboard navigation works
- ✅ Focus states visible
- ✅ ARIA labels present
- ✅ Color contrast sufficient
- ✅ Screen reader compatible

---

## Phase 7: Performance Testing

### Load Testing
1. Test with 0 competitions
2. Test with 100+ competitions
3. Test with 1000+ registrations
4. Verify pagination handles large datasets
5. Check notification polling doesn't cause memory leaks

### Expected Performance:
- Competition list loads < 1 second
- Registration action completes < 500ms
- Notifications load < 300ms
- Search/filter updates < 100ms

---

## Bug Reporting Template

When you find a bug, report it with:

```markdown
### Bug Title
**Severity**: Critical / High / Medium / Low
**Area**: Student / Admin / Backend / Database
**Steps to Reproduce**:
1. Step 1
2. Step 2
3. Step 3

**Expected Behavior**:
What should happen

**Actual Behavior**:
What actually happens

**Screenshots/Logs**:
[Attach relevant info]

**Environment**:
- Browser: Chrome 120
- OS: Windows 11
- User Type: Student / Admin
```

---

## Success Criteria

All tests pass when:
- ✅ Students can browse, register, and cancel registrations
- ✅ Admins can view, search, filter, and export registrations
- ✅ Notifications appear in real-time
- ✅ All UI states handled correctly
- ✅ No console errors
- ✅ Database constraints enforced
- ✅ RLS policies secure data properly
- ✅ Performance meets benchmarks

---

## Next Steps After Testing

Once all tests pass:
1. Document any bugs found and fix them
2. Proceed to Phase 2 implementation (Admin Announcements & Results)
3. Implement Phase 3 enhancements (Status automation, emails, leaderboards)

---

## Quick Test Checklist

Use this for rapid validation:

**Student Tests**:
- [ ] Browse competitions
- [ ] Register for competition
- [ ] Cancel registration
- [ ] View my registrations
- [ ] Check notifications
- [ ] Registration restrictions work

**Admin Tests**:
- [ ] View registrations list
- [ ] Search registrations
- [ ] Filter by status
- [ ] Export to CSV
- [ ] Pagination works

**API Tests**:
- [ ] All endpoints return correct status codes
- [ ] Error messages are descriptive
- [ ] Authorization works properly

**UI Tests**:
- [ ] No visual glitches
- [ ] Loading states show
- [ ] Responsive on mobile
- [ ] Toast notifications work

---

## Contact for Issues

If you encounter system-wide failures or database issues:
1. Check backend console for error logs
2. Verify database connection
3. Check Supabase dashboard for RLS policy conflicts
4. Review browser console for frontend errors

Happy Testing! 🚀
