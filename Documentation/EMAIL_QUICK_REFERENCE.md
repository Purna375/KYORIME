# Email System Quick Reference Card 📧

## 🚀 Quick Start (3 Steps)

### 1. Install & Configure
```bash
cd backend
npm install nodemailer node-cron
```

Add to `.env`:
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
FRONTEND_URL=https://kyorime-app.vercel.app
```

### 2. Run Database Migration
In Supabase SQL Editor:
```sql
ALTER TABLE competitions
ADD COLUMN reminder_24h_sent BOOLEAN DEFAULT FALSE,
ADD COLUMN reminder_1h_sent BOOLEAN DEFAULT FALSE,
ADD COLUMN live_notification_sent BOOLEAN DEFAULT FALSE;
```

### 3. Start Server
```bash
npm run dev
```

**✅ Done!** Emails now sent automatically.

---

## 📧 Available Email Templates

| Template | When Sent | Recipient |
|----------|-----------|-----------|
| 🎉 Welcome | Account registration | New user |
| ✅ Registration Confirm | Competition signup | Participant |
| ⏰ 24h Reminder | 24 hours before | All registered |
| 🚨 1h Reminder | 1 hour before | All registered |
| 🔴 Live Alert | Competition starts | All registered |
| 📢 Announcement | Admin creates | All registered |
| 🏆 Results | Admin submits | Participants |
| ⚠️ Disqualified | Admin action | Affected user |

---

## 🔧 Common Tasks

### Send Test Email
```javascript
const { sendEmail } = require('./services/emailService');

sendEmail('test@example.com', 'welcome', {
    full_name: 'Test User',
    email: 'test@example.com'
});
```

### Check Email Logs
```bash
# In backend console, look for:
✅ Email sent: welcome to user@example.com - MessageID: abc123
❌ Email sending failed: template to user@example.com
```

### Verify Cron Jobs Running
```bash
# Watch for these logs every 5 minutes:
🕒 Checking competition reminders...
✅ 24h reminder sent to 5 participants
```

### Reset Reminder Flags
```sql
-- If you need to resend reminders for testing
UPDATE competitions
SET reminder_24h_sent = FALSE,
    reminder_1h_sent = FALSE,
    live_notification_sent = FALSE
WHERE id = 'competition-id';
```

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| No emails received | 1. Check spam folder<br>2. Verify SMTP credentials<br>3. Check backend logs |
| "Invalid login" error | Use App Password, not account password<br>Enable 2FA on Gmail |
| Cron not running | Restart server<br>Check logs for "Cron jobs initialized" |
| Duplicate emails | Check database flags are being set<br>Verify only one server instance |

---

## 📍 Key Files

| File | Purpose |
|------|---------|
| `backend/services/emailService.js` | Email templates & sending |
| `backend/services/cronService.js` | Automated reminders |
| `backend/.env` | SMTP configuration |
| `backend/database/email_notifications_schema.sql` | Database migration |

---

## 🎯 Gmail Setup (5 Minutes)

1. **Enable 2FA**: https://myaccount.google.com/security
2. **Generate App Password**: https://myaccount.google.com/apppasswords
3. Select **Mail** → **Other (Kyorime Backend)**
4. Copy 16-character password
5. Paste in `.env` as `SMTP_PASS` (no spaces)
6. Done! ✅

---

## 📊 What Happens Automatically

### Every 5 Minutes
- Check for competitions 24h away → Send reminder emails
- Check for competitions 1h away → Send urgent alerts
- Check for competitions starting → Send "LIVE NOW" emails
- Update statuses: upcoming → active → completed

### Every Hour
- Cleanup expired tokens (password reset, verification)

### On User Action
- Register account → Welcome email
- Register for competition → Confirmation email
- Admin creates announcement → Notification emails
- Admin submits results → Results emails
- Admin disqualifies → Disqualification email

---

## ✅ Verification Checklist

After setup, verify:
- [ ] Server starts without errors
- [ ] Logs show "Email service ready to send messages"
- [ ] Logs show "Cron jobs initialized"
- [ ] Register test account → Receive welcome email
- [ ] Register for competition → Receive confirmation
- [ ] Database has tracking columns

---

## 🚀 Production Recommendations

For production, upgrade to:
- **SendGrid** (100/day free, unlimited paid)
- **AWS SES** ($0.10 per 1000 emails)
- **Mailgun** (Developer-friendly)

Benefits:
- Better deliverability (90%+ vs 70%)
- Analytics dashboard
- Higher limits
- Webhook events
- Professional appearance

---

## 📞 Getting Help

1. Check backend logs first
2. Review `EMAIL_CONFIGURATION.md`
3. See `PHASE_3_TESTING_GUIDE.md`
4. Read `PHASE_3_COMPLETE_SUMMARY.md`

---

## 🎉 You're Ready!

Email system is now fully operational. Users will receive:
- ✅ Welcome on signup
- ✅ Confirmation on registration
- ✅ Reminders before competitions
- ✅ Alerts when competitions go live
- ✅ Results with their rank
- ✅ All announcements

**Enjoy automated, professional email notifications!** 🚀
