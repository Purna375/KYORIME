# Email Configuration for Kyorime Platform

## Environment Variables Required

Add these to your `.env` file in the backend directory:

```bash
# Email Service Configuration (SMTP)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password

# Frontend URL for email links
FRONTEND_URL=https://kyorime-app.vercel.app
```

## Gmail Configuration (Recommended for Development)

### Step 1: Enable 2-Factor Authentication
1. Go to your Google Account settings
2. Navigate to Security
3. Enable 2-Step Verification

### Step 2: Generate App Password
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Other (Custom name)"
3. Name it "Kyorime Backend"
4. Copy the 16-character password
5. Use this as your `SMTP_PASS` value

### Step 3: Update .env File
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=xxxx xxxx xxxx xxxx  # Your 16-char app password
FRONTEND_URL=https://kyorime-app.vercel.app
```

## Alternative Email Providers

### SendGrid (Production Recommended)
```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
```

### AWS SES (Scalable Production)
```bash
SMTP_HOST=email-smtp.us-east-1.amazonaws.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-aws-access-key
SMTP_PASS=your-aws-secret-key
```

### Mailgun
```bash
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=postmaster@your-domain.mailgun.org
SMTP_PASS=your-mailgun-smtp-password
```

### Outlook/Microsoft 365
```bash
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
```

## Email Templates Available

The system includes professionally designed HTML email templates for:

### Account Related
- ✅ **Welcome Email**: Sent after successful registration
- ✅ **Email Verification**: With token link (if implemented)
- ✅ **Password Reset**: With secure reset link (if implemented)

### Competition Related
- ✅ **Registration Confirmation**: Sent after registering for competition
- ✅ **24-Hour Reminder**: Sent 24 hours before competition starts
- ✅ **1-Hour Reminder**: Sent 1 hour before competition starts
- ✅ **Live Notification**: Sent when competition goes live
- ✅ **Announcement**: Sent when admin creates announcement
- ✅ **Results Published**: Sent when results are available with user's rank
- ✅ **Disqualification**: Sent when user is disqualified with reason

## Automated Cron Jobs

The system runs these automated tasks:

### Every 5 Minutes
- Check for competitions needing 24h reminders
- Check for competitions needing 1h reminders  
- Check for competitions going live now
- Update competition statuses (upcoming → active → completed)

### Every Hour
- Cleanup expired tokens (password reset, email verification)

## Testing Email Service

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure .env
Update your `.env` file with valid SMTP credentials

### 3. Start Backend Server
```bash
npm run dev
```

### 4. Test Registration
Register a new account. You should receive a welcome email immediately.

### 5. Test Competition Emails
- Register for a competition → Receive confirmation email
- Admin creates announcement → Receive announcement email
- Admin submits results → Receive results email

### 6. Monitor Logs
The backend logs all email operations:
- ✅ Success: `Email sent: welcome to user@example.com - MessageID: xxxxx`
- ❌ Error: `Email sending failed: welcome to user@example.com`

## Troubleshooting

### "Invalid login" Error with Gmail
- Make sure 2FA is enabled
- Use App Password, not regular password
- Remove spaces from App Password in .env

### Emails Not Sending
1. Check SMTP credentials are correct
2. Check internet connection
3. Check firewall isn't blocking port 587
4. Look at backend console logs for error details

### Emails Going to Spam
- For production, use a proper domain email (not Gmail)
- Set up SPF, DKIM, and DMARC records
- Use SendGrid or AWS SES for better deliverability
- Start with low email volumes

### Rate Limiting
- Gmail: 500 emails/day, 100 per batch
- SendGrid Free: 100 emails/day
- For higher volume, upgrade to paid plan

## Production Recommendations

1. **Use Professional Email Service**: SendGrid, AWS SES, or Mailgun
2. **Set up Domain Authentication**: SPF, DKIM, DMARC records
3. **Monitor Email Deliverability**: Track open rates, bounce rates
4. **Implement Email Queue**: Use Bull or Redis for async processing
5. **Add Unsubscribe Links**: For promotional emails
6. **Respect Rate Limits**: Implement proper throttling
7. **Log All Email Events**: Track sends, opens, clicks, bounces
8. **Test Email Rendering**: Use Litmus or Email on Acid
9. **A/B Test Subject Lines**: Improve open rates
10. **Handle Bounces**: Remove invalid email addresses automatically

## Database Schema Changes

Run this migration to add email notification tracking:

```bash
psql -h your-db-host -U your-user -d your-database -f backend/database/email_notifications_schema.sql
```

Or execute in Supabase SQL editor:
```sql
ALTER TABLE competitions
ADD COLUMN IF NOT EXISTS reminder_24h_sent BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS reminder_1h_sent BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS live_notification_sent BOOLEAN DEFAULT FALSE;
```

## Email Service Architecture

```
User Action → Controller → emailService.sendEmail()
                              ↓
                         nodemailer.transporter
                              ↓
                      SMTP Server (Gmail/SendGrid)
                              ↓
                      User's Email Inbox
```

```
Cron Job (5 min) → cronService.checkReminders()
                        ↓
                   Query competitions due for reminder
                        ↓
                   emailService.sendBulkEmails()
                        ↓
                   Send to all registered users
                        ↓
                   Update reminder_sent flag
```

## Security Best Practices

1. **Never commit .env file**: Add to .gitignore
2. **Use App Passwords**: Don't use account passwords
3. **Rotate credentials regularly**: Every 90 days
4. **Monitor suspicious activity**: Check SMTP logs
5. **Encrypt sensitive data**: Use environment variables
6. **Limit access**: Only backend should have SMTP credentials
7. **Use TLS/SSL**: Always encrypt email transport
8. **Validate email addresses**: Before sending
9. **Implement rate limiting**: Prevent abuse
10. **Log all email operations**: For audit trail

## Performance Optimization

1. **Async email sending**: Don't block API responses
2. **Batch operations**: Send multiple emails together
3. **Use email queue**: Process in background
4. **Cache templates**: Compile once, use many times
5. **Optimize HTML**: Minimize email size
6. **Lazy loading images**: Use CDN for images
7. **Text fallback**: Always include plain text version

## Next Steps

1. ✅ Install dependencies: `npm install`
2. ✅ Configure .env with SMTP credentials
3. ✅ Run database migration
4. ✅ Start backend server
5. ✅ Test registration email
6. ✅ Test competition emails
7. ⏳ Monitor cron jobs in production
8. ⏳ Set up email analytics dashboard
9. ⏳ Implement email preferences/unsubscribe
10. ⏳ Add email templates editor for admins
