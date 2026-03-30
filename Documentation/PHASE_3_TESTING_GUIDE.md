# Phase 3 Email System Testing Guide

## Pre-requisites
- ✅ Backend server running with email configuration
- ✅ Valid SMTP credentials in .env
- ✅ Database migration applied
- ✅ Test email account for receiving

## Test Suite

---

## Test 1: Welcome Email on Registration ✉️

### Objective
Verify that new users receive a welcome email immediately after account creation.

### Steps
1. **Via API**:
   ```bash
   curl -X POST https://kyorime.vercel.app/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "testuser1@example.com",
       "password": "Test123!@#",
       "fullName": "Test User One"
     }'
   ```

2. **Via Frontend**:
   - Open https://kyorime-app.vercel.app
   - Click "Register" or "Sign Up"
   - Fill form with test email
   - Submit

### Expected Results
- ✅ API returns 201 with user data and tokens
- ✅ Backend logs: `✅ Email sent: welcome to testuser1@example.com`
- ✅ Email received within 5-10 seconds
- ✅ Subject: "🎉 Welcome to Kyorime - Your Learning Journey Begins!"
- ✅ Email contains:
  - User's name in greeting
  - List of platform features
  - "Go to Dashboard" button
  - Proper HTML formatting

### Verify
- [ ] Email delivered successfully
- [ ] No errors in backend logs
- [ ] Email looks professional on desktop
- [ ] Email looks good on mobile
- [ ] Links work correctly

---

## Test 2: Competition Registration Email ✉️

### Objective
Confirm participants receive confirmation email after registering for competition.

### Steps
1. Create a test competition as admin (or use existing)
2. Login as student
3. Navigate to Competitions page
4. Click "Register" on a competition
5. Confirm registration

### Expected Results
- ✅ Registration successful message
- ✅ Backend logs: `✅ Email sent: competitionRegistration to user@example.com`
- ✅ Email received within seconds
- ✅ Subject: "✅ Registration Confirmed - [Competition Title]"
- ✅ Email contains:
  - User's name
  - Competition title
  - Competition type, dates, duration
  - "View Competition" button

### Verify
- [ ] Email delivered
- [ ] Competition details correct
- [ ] Dates formatted properly
- [ ] Button links to correct competition

---

## Test 3: Announcement Email ✉️

### Objective
Test that registered participants receive announcement emails.

### Steps
1. Login as admin (https://kyorime-tnze.vercel.app)
2. Go to Competitions → Select competition → Announcements
3. Create new announcement:
   - Title: "Important Update"
   - Content: "Please arrive 15 minutes early"
   - Priority: High
   - ✅ Check "Send Notification"
4. Click "Create Announcement"

### Expected Results
- ✅ Announcement created successfully
- ✅ Backend logs: `📧 Sending emails to X participants`
- ✅ All registered users receive email
- ✅ Subject: "📢 Announcement: Important Update"
- ✅ Email contains:
  - User's name
  - Competition title
  - Announcement title and content
  - Priority indicator
  - "View Competition" button

### Verify
- [ ] All registered users received it
- [ ] Content matches announcement
- [ ] Priority reflected in design
- [ ] No users received duplicate emails

---

## Test 4: Results Publication Email ✉️

### Objective
Verify users receive personalized results email with rank and score.

### Steps
1. Ensure competition has registered participants
2. Login as admin → Competition → Submit Results
3. Enter scores for participants
4. Click "Auto Calculate Ranks"
5. Submit results

### Expected Results
- ✅ Results submitted successfully
- ✅ Backend logs: `✅ Email sent: competitionResults to user@example.com`
- ✅ Each participant receives email
- ✅ Subject: "🏆 Results Published - [Competition Title]"
- ✅ Email contains:
  - User's rank (#1, #2, etc.)
  - User's score
  - Special message for top 3
  - "View Full Leaderboard" button

### Verify
- [ ] Each user got correct rank
- [ ] Scores match submitted data
- [ ] Top 3 have congratulations message
- [ ] Leaderboard link works

---

## Test 5: 24-Hour Reminder Email ⏰

### Objective
Test automated reminder sent 24 hours before competition.

### Setup
1. Create competition with start_date = 24 hours from now
   ```sql
   -- In Supabase SQL editor
   UPDATE competitions
   SET start_date = NOW() + INTERVAL '24 hours',
       reminder_24h_sent = FALSE
   WHERE id = 'competition-id-here';
   ```

2. Register test users
3. Wait for cron job (runs every 5 minutes)

### Expected Results
- ✅ Within 5-10 minutes, backend logs: `📧 Sending 24h reminder for: [Competition]`
- ✅ Registered users receive email
- ✅ Subject: "⏰ Reminder: [Competition] starts in 24 hours!"
- ✅ Email contains:
  - Orange/yellow gradient
  - "Competition Tomorrow" header
  - Start time
  - Duration
  - Competition type
  - "View Competition Details" button

### Verify
- [ ] Email sent automatically
- [ ] Flag `reminder_24h_sent` set to TRUE in database
- [ ] No duplicate sends
- [ ] All registered users received it

---

## Test 6: 1-Hour Reminder Email ⏰

### Objective
Test urgent reminder sent 1 hour before competition.

### Setup
```sql
UPDATE competitions
SET start_date = NOW() + INTERVAL '1 hour',
    reminder_1h_sent = FALSE
WHERE id = 'competition-id-here';
```

### Expected Results
- ✅ Backend logs: `📧 Sending 1h reminder for: [Competition]`
- ✅ Subject: "🚨 [Competition] starts in 1 HOUR!"
- ✅ Email contains:
  - Red gradient (urgent)
  - "STARTING SOON" header
  - Large emphasis on 1 HOUR
  - "Go to Competition" button

### Verify
- [ ] Sent within 5 minutes of target time
- [ ] Flag `reminder_1h_sent` = TRUE
- [ ] Urgent tone reflected in design

---

## Test 7: Live Competition Start Email 🔴

### Objective
Test notification sent when competition goes live.

### Setup
```sql
UPDATE competitions
SET start_date = NOW(),
    live_notification_sent = FALSE
WHERE id = 'competition-id-here';
```

### Expected Results
- ✅ Backend logs: `📧 Sending LIVE notification for: [Competition]`
- ✅ Subject: "🔴 LIVE NOW: [Competition]"
- ✅ Email contains:
  - Purple gradient
  - "LIVE NOW" badge
  - Large "START COMPETITION NOW!" button
  - Exciting call-to-action

### Verify
- [ ] Sent immediately when status changes
- [ ] Flag `live_notification_sent` = TRUE
- [ ] Button goes to competition page

---

## Test 8: Disqualification Email ⚠️

### Objective
Test notification sent when admin disqualifies a participant.

### Steps
1. Admin → Competition → Registrations
2. Select a user
3. Change status to "Disqualified"
4. Enter reason: "Violated competition rules"
5. Update

### Expected Results
- ✅ Backend logs: `✅ Email sent: competitionDisqualified to user@example.com`
- ✅ Subject: "⚠️ Registration Update - [Competition]"
- ✅ Email contains:
  - Red gradient
  - User's name
  - Competition title
  - Reason for disqualification
  - "Contact Support" button

### Verify
- [ ] User received email
- [ ] Reason displayed correctly
- [ ] Professional and respectful tone

---

## Test 9: Auto Status Updates ⚙️

### Objective
Verify cron job automatically updates competition statuses.

### Setup
1. Create competitions with various dates:
   - Competition A: start_date in past, status = 'upcoming'
   - Competition B: end_date in past, status = 'active'

### Expected Results
After cron runs (every 5 minutes):
- ✅ Competition A: status → 'active'
- ✅ Competition B: status → 'completed'
- ✅ Backend logs: `🟢 Updated X competitions to active`
- ✅ Backend logs: `🏁 Updated X competitions to completed`

### Verify
- [ ] Status transitions correct
- [ ] Logged in backend console
- [ ] No manual intervention needed

---

## Test 10: Bulk Email Performance 📊

### Objective
Test system handles sending to many recipients efficiently.

### Steps
1. Register 50+ users for a competition
2. Admin creates announcement with "Send Notification"
3. Monitor backend logs

### Expected Results
- ✅ All emails queued successfully
- ✅ Small delays (100ms) between sends
- ✅ No rate limiting errors
- ✅ All users receive email within 1-2 minutes
- ✅ Backend logs: `✅ Sent notifications to 50 participants`

### Verify
- [ ] No failed sends
- [ ] No errors in logs
- [ ] Reasonable send time
- [ ] No rate limit hit

---

## Test 11: Error Handling 🛡️

### Objective
Verify system handles email failures gracefully.

### Steps
1. Temporarily set invalid SMTP credentials in .env
2. Register new account
3. Check backend logs

### Expected Results
- ✅ API still returns success (email sent async)
- ✅ Backend logs: `❌ Email sending failed: welcome to user@example.com`
- ✅ Server doesn't crash
- ✅ User account still created successfully

### Verify
- [ ] API doesn't fail
- [ ] Error logged properly
- [ ] User can login normally
- [ ] Server stable

---

## Test 12: Email Template Rendering 🎨

### Objective
Verify emails render correctly across devices and clients.

### Test Matrix
- [ ] Gmail Desktop
- [ ] Gmail Mobile App
- [ ] Outlook Desktop
- [ ] Outlook Web
- [ ] Apple Mail
- [ ] Yahoo Mail
- [ ] Mobile browsers (Chrome, Safari)

### Check
- [ ] Images load
- [ ] Buttons work
- [ ] Colors display correctly
- [ ] Responsive on mobile
- [ ] No broken layouts
- [ ] Links clickable

---

## Test 13: Email Link Navigation 🔗

### Objective
Verify all email links go to correct pages.

### Test Links
1. Welcome Email → "Go to Dashboard" → `/dashboard`
2. Registration Email → "View Competition" → `/dashboard/quizes-comp/[id]`
3. Announcement → "View Competition" → `/dashboard/quizes-comp/[id]`
4. Results Email → "View Full Leaderboard" → `/dashboard/quizes-comp/[id]/leaderboard`
5. Disqualification → "Contact Support" → `/support`

### Verify
- [ ] All links use correct frontend URL
- [ ] Authentication handled properly
- [ ] Deep links work
- [ ] No 404 errors

---

## Test 14: Email Content Personalization 👤

### Objective
Verify emails contain correct personalized data.

### Check
- [ ] User's actual name in greeting
- [ ] Correct competition title
- [ ] Accurate dates/times
- [ ] Right rank and score in results
- [ ] Proper announcement content

---

## Test 15: Spam Score Check 📧

### Objective
Ensure emails don't trigger spam filters.

### Tools
- Mail-tester.com
- GlockApps
- Litmus Spam Testing

### Steps
1. Send test email to checking service
2. Review spam score (aim for 8+/10)
3. Check for issues

### Common Fixes
- [ ] No spam trigger words
- [ ] Proper sender authentication
- [ ] Text/HTML balance
- [ ] No excessive links
- [ ] Professional formatting

---

## Continuous Monitoring 📊

### Daily Checks
- [ ] Review backend logs for email errors
- [ ] Check cron job execution logs
- [ ] Monitor email delivery rates
- [ ] Track bounce/spam complaints

### Weekly Review
- [ ] Email open rates
- [ ] Click-through rates
- [ ] User feedback on emails
- [ ] Performance metrics

---

## Troubleshooting Common Issues

### Issue: No emails received
**Check**:
1. SMTP credentials correct in .env?
2. Port 587 not blocked by firewall?
3. Internet connection working?
4. Check spam folder
5. Backend logs show success?

### Issue: Cron jobs not running
**Check**:
1. Server restarted since adding cronService?
2. Logs show "Cron jobs initialized"?
3. Any errors in startup logs?

### Issue: Duplicate emails
**Check**:
1. Database flags being set?
2. Multiple server instances running?
3. Cron schedule correct (>=5 min)?

---

## Post-Testing Checklist

After all tests pass:
- [ ] Update .env with production SMTP
- [ ] Run database migration on production
- [ ] Configure SendGrid/SES for production
- [ ] Set up SPF/DKIM/DMARC records
- [ ] Enable email analytics
- [ ] Set up monitoring alerts
- [ ] Document any custom configurations
- [ ] Train admin users on email features

---

## Success Criteria ✅

Phase 3 testing complete when:
- ✅ All 15 tests pass
- ✅ Emails render correctly on major clients
- ✅ No errors in production logs
- ✅ Cron jobs running reliably
- ✅ Users receiving all notifications
- ✅ Admin can manage announcements
- ✅ Results emails personalized correctly
- ✅ Automated reminders working
- ✅ Status transitions automatic
- ✅ Performance acceptable with bulk sends

**Status**: Ready for production deployment! 🚀
