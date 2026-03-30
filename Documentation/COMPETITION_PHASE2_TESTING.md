# Phase 2 Testing Guide - Admin Tools

## Quick Test URLs

**Admin Panel**:
- Announcements: `https://kyorime-tnze.vercel.app/competitions/[compId]/announcements`
- Results Entry: `https://kyorime-tnze.vercel.app/competitions/[compId]/results`
- Competition Detail: `https://kyorime-tnze.vercel.app/competitions/[compId]`

**Student Side**:
- Leaderboard: `https://kyorime-app.vercel.app/dashboard/quizes-comp/[compId]/leaderboard`

---

## Test 1: Announcements System

### Create Announcement (Admin)

**Steps**:
1. Navigate to `https://kyorime-tnze.vercel.app/competitions/[compId]/announcements`
2. Click "New Announcement" button
3. Fill in form:
   - Title: "Important Update"
   - Content: "Competition starts tomorrow at 10 AM"
   - Priority: "High Priority"
   - Check "Send notifications to participants"
4. Click "Create Announcement"

**Expected Results**:
- ✅ Form submits successfully
- ✅ Toast notification appears
- ✅ New announcement appears in list
- ✅ Priority badge is "High Priority" in orange
- ✅ All registered participants receive notification

**Verify Notifications**:
1. Log in as a registered student
2. Check notification bell in sidebar
3. Should see "📢 Important Update" notification
4. Click notification - should navigate to competition

---

### View Announcements (Student)

**Steps**:
1. Navigate to competition detail page (student side)
2. Look for announcements section

**Expected Results**:
- ✅ Announcements visible
- ✅ Formatted correctly with timestamps
- ✅ Priority badges shown

---

### Delete Announcement (Admin)

**Steps**:
1. On announcements page
2. Click trash icon on an announcement
3. Confirm deletion

**Expected Results**:
- ✅ Confirmation dialog appears
- ✅ Announcement removed from list
- ✅ Toast notification shown

---

## Test 2: Results Entry System

### Submit Results (Admin)

**Steps**:
1. Navigate to `https://kyorime-tnze.vercel.app/competitions/[compId]/results`
2. Verify participant list loads
3. Enter scores for participants:
   - Participant 1: 95
   - Participant 2: 87
   - Participant 3: 92
4. Enter time taken (optional):
   - Participant 1: 3600 (seconds)
   - Participant 2: 4200
   - Participant 3: 3900
5. Click "Auto Calculate Ranks"
6. Verify ranks are assigned (1, 3, 2 based on scores)
7. Click "Submit Results"
8. Confirm submission

**Expected Results**:
- ✅ Participant list loads from registrations
- ✅ Score inputs work
- ✅ Ranks auto-calculate correctly (highest score = rank 1)
- ✅ Time used as tiebreaker if scores equal
- ✅ Confirmation dialog appears
- ✅ Submission succeeds
- ✅ Toast shows success message with count
- ✅ Redirects to competition detail page

**Verify Notifications**:
1. Log in as registered student
2. Check notification bell
3. Should see "🏆 Competition Results Available" notification
4. Click - navigates to leaderboard

---

### Export CSV Template (Admin)

**Steps**:
1. On results entry page
2. Click "Export Template"

**Expected Results**:
- ✅ CSV file downloads
- ✅ Contains columns: User ID, Name, Email, Score, Rank, Time Taken
- ✅ Pre-filled with participant data
- ✅ Can be edited in Excel/Google Sheets

---

### Update Existing Results (Admin)

**Steps**:
1. After submitting results once
2. Change some scores
3. Click "Auto Calculate Ranks" again
4. Submit again

**Expected Results**:
- ✅ Existing results are updated (not duplicated)
- ✅ Upsert functionality works
- ✅ New notifications sent

---

## Test 3: Leaderboard Display

### View Leaderboard (Student)

**Steps**:
1. Navigate to competitions list
2. Find a completed competition with results
3. Click "View Leaderboard" button

**Expected Results**:
- ✅ Leaderboard page loads
- ✅ Competition title shown in header
- ✅ Top 3 podium displays:
  - 1st place: Gold gradient, tallest
  - 2nd place: Silver gradient, medium
  - 3rd place: Bronze gradient, shortest
- ✅ Full table shows all participants
- ✅ Columns: Rank, Participant, College, Score, Time
- ✅ If current user participated, their row is highlighted in cyan
- ✅ "You" badge appears next to name
- ✅ User's rank shown in header badge
- ✅ Time formatted as "Xm Ys"
- ✅ Animations play on page load

---

### Empty Leaderboard State

**Steps**:
1. Navigate to leaderboard of competition without results

**Expected Results**:
- ✅ Empty state shown
- ✅ Message: "No results yet"
- ✅ Icon displayed
- ✅ Helpful text shown

---

## Test 4: Broadcast Notifications

### Send Broadcast (Admin - via API)

**Using API Client**:
```javascript
await competitionAPI.broadcastNotification(competitionId, {
  title: "Competition Reminder",
  message: "Competition starts in 1 hour!",
  priority: "high"
});
```

**Or using Terminal/Postman**:
```bash
curl -X POST https://kyorime.vercel.app/api/competitions/[compId]/broadcast \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Competition Reminder",
    "message": "Competition starts in 1 hour!",
    "priority": "high"
  }'
```

**Expected Results**:
- ✅ All registered participants receive notification
- ✅ Response shows recipient count
- ✅ Students see notification in bell dropdown
- ✅ Clicking navigates to competition

---

## Test 5: Registration Status Management

### Disqualify Participant (Admin - via API)

**Using API Client**:
```javascript
await competitionAPI.updateRegistrationStatus(competitionId, registrationId, {
  status: "disqualified",
  reason: "Violated code of conduct"
});
```

**Or using Terminal/Postman**:
```bash
curl -X PATCH https://kyorime.vercel.app/api/competitions/[compId]/registrations/[regId]/status \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "status": "disqualified",
    "reason": "Violated code of conduct"
  }'
```

**Expected Results**:
- ✅ Registration status updated in database
- ✅ User receives high-priority notification
- ✅ Notification includes reason
- ✅ Status visible in registrations list

**Verify Notification**:
1. Log in as affected student
2. Check notification bell
3. Should see "⚠️ Registration Status Updated" with reason

---

## Test 6: Integration Tests

### End-to-End Flow

**Scenario**: Admin creates competition → Students register → Admin announces → Admin submits results → Students view leaderboard

**Steps**:
1. **Create Competition** (Phases 1+2 setup)
2. **Students Register** (Phase 1)
3. **Admin Creates Announcement**:
   - Navigate to announcements page
   - Create announcement with notification
4. **Students Receive Notification**:
   - Check bell icon
   - See announcement notification
5. **Admin Submits Results**:
   - Navigate to results page
   - Enter scores
   - Auto-calculate ranks
   - Submit
6. **Students Receive Results Notification**:
   - Check bell icon
   - See results notification
7. **Students View Leaderboard**:
   - Click "View Leaderboard" on competition card
   - See podium and rankings
   - Find own position

**Expected Results**:
- ✅ Complete flow works without errors
- ✅ All notifications received
- ✅ Leaderboard accurate
- ✅ User experience smooth

---

## Test 7: Edge Cases

### Empty States

**Test Cases**:
- [ ] Leaderboard with no results
- [ ] Announcements with no announcements
- [ ] Results entry with no registrations

**Expected**: Helpful empty states with appropriate messages

---

### Error Handling

**Test Cases**:
- [ ] Submit results without scores
- [ ] Create announcement without title
- [ ] Delete non-existent announcement
- [ ] View leaderboard for non-existent competition
- [ ] Broadcast to competition with no participants

**Expected**: Appropriate error messages, no crashes

---

### Concurrent Actions

**Test Cases**:
- [ ] Multiple admins creating announcements simultaneously
- [ ] Admin submitting results while students viewing leaderboard
- [ ] Admin deleting announcement while students viewing

**Expected**: No race conditions, proper locking, consistent state

---

## Test 8: UI/UX Validation

### Admin Panel

**Visual Checks**:
- [ ] Announcement priority colors correct
- [ ] Results table responsive
- [ ] Buttons have hover effects
- [ ] Loading spinners appear during async ops
- [ ] Toast notifications positioned correctly
- [ ] Forms validate inputs

**Interaction Checks**:
- [ ] Keyboard navigation works
- [ ] Tab order logical
- [ ] Focus states visible
- [ ] Error messages helpful
- [ ] Confirmation dialogs appear for destructive actions

---

### Student Side

**Visual Checks**:
- [ ] Leaderboard podium visually appealing
- [ ] Top 3 stand out with gradients
- [ ] Current user row highlighted
- [ ] Icons appropriate (trophy, medals)
- [ ] Responsive on mobile
- [ ] Animations smooth

**Interaction Checks**:
- [ ] "View Leaderboard" button works from card
- [ ] Navigation back button works
- [ ] Table scrolls on small screens
- [ ] Notifications clickable

---

## Test 9: Performance

**Load Tests**:
- [ ] Leaderboard with 1000+ participants
- [ ] Results entry with 500+ registrations
- [ ] 50+ announcements in timeline

**Expected Performance**:
- Leaderboard loads < 2 seconds
- Results table renders < 1 second
- Announcements page loads < 500ms
- Auto-calculate ranks completes < 200ms
- No memory leaks on repeated actions

---

## Test 10: Data Validation

### Backend Validation

**Test Invalid Inputs**:
- [ ] Negative scores
- [ ] Invalid status values
- [ ] Missing required fields
- [ ] SQL injection attempts
- [ ] XSS attempts in announcement content

**Expected**: All bad inputs rejected with clear error messages

---

### Frontend Validation

**Test Inputs**:
- [ ] Empty announcement title
- [ ] Empty content
- [ ] Non-numeric scores
- [ ] Invalid time values

**Expected**: Form validation prevents submission, shows error messages

---

## Bug Reporting Template

```markdown
### Bug: [Title]
**Severity**: Critical / High / Medium / Low
**Component**: Announcements / Results / Leaderboard / Broadcasting / Registration Management
**Steps to Reproduce**:
1. Step 1
2. Step 2
3. Step 3

**Expected Behavior**:
[What should happen]

**Actual Behavior**:
[What actually happens]

**Screenshots/Logs**:
[Attach evidence]

**Environment**:
- Browser: 
- User Role: Admin / Student
- Competition Status:
```

---

## Success Criteria

All tests pass when:
- ✅ Admins can create announcements with notifications
- ✅ Admins can submit and update results
- ✅ Students can view leaderboard with podium
- ✅ Broadcasting works to all participants
- ✅ Registration status management functional
- ✅ All notifications delivered correctly
- ✅ No console errors
- ✅ UI responsive and visually appealing
- ✅ Performance acceptable under load
- ✅ Data validation prevents bad inputs

---

## Quick Commands

**Start Backend**:
```bash
cd backend
npm run dev
```

**Start Frontend**:
```bash
cd frontend1
npm run dev
```

**Start Admin Panel**:
```bash
cd admin
npm run dev
```

**Check Database**:
```sql
-- View announcements
SELECT * FROM competition_announcements ORDER BY created_at DESC;

-- View results
SELECT * FROM competition_results ORDER BY rank ASC;

-- View notifications
SELECT * FROM user_notifications ORDER BY created_at DESC LIMIT 10;
```

---

## Testing Checklist

**Phase 2 Features**:
- [ ] Create announcement
- [ ] View announcements
- [ ] Delete announcement
- [ ] Announcement notifications sent
- [ ] Submit results (new)
- [ ] Update results (existing)
- [ ] Auto-calculate ranks
- [ ] Export CSV template
- [ ] View leaderboard
- [ ] Podium display (top 3)
- [ ] Current user highlighting
- [ ] Broadcast notification
- [ ] Update registration status
- [ ] Disqualification with reason
- [ ] All notifications delivered
- [ ] Navigation buttons work

**Integration**:
- [ ] Announcement → Notification → User receives
- [ ] Results → Leaderboard updates
- [ ] Status change → Notification sent
- [ ] Broadcast → All users receive

**UI/UX**:
- [ ] No visual glitches
- [ ] Responsive design
- [ ] Loading states show
- [ ] Toast notifications work
- [ ] Empty states helpful
- [ ] Error messages clear

---

Happy Testing! Phase 2 is ready for validation! 🚀
