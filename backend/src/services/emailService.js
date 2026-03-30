const nodemailer = require('nodemailer');

// Email configuration
const emailConfig = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
};

// Create reusable transporter
const transporter = nodemailer.createTransport(emailConfig);

// Verify connection configuration
transporter.verify((error, success) => {
    if (error) {
        console.error('❌ Email service configuration error:', error);
    } else {
        console.log('✅ Email service ready to send messages');
    }
});

// Email templates
const templates = {
    // Account related emails
    welcome: (userData) => ({
        subject: '🎉 Welcome to Kyorime - Your Learning Journey Begins!',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to Kyorime!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name || 'there'}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Thank you for joining Kyorime, your all-in-one platform for learning, practice, and career preparation!
                    </p>
                    <p style="color: #666; line-height: 1.6;">
                        Your account has been successfully created. Here's what you can do now:
                    </p>
                    <ul style="color: #666; line-height: 1.8;">
                        <li>🎯 Take AI-powered mock interviews</li>
                        <li>📚 Access personalized learning paths</li>
                        <li>💻 Practice coding challenges</li>
                        <li>🏆 Participate in competitions</li>
                        <li>📊 Track your progress with analytics</li>
                    </ul>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard" 
                           style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Go to Dashboard
                        </a>
                    </div>
                    <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                        If you didn't create this account, please ignore this email.
                    </p>
                </div>
            </div>
        `
    }),

    emailVerification: (userData, verificationToken) => ({
        subject: '✉️ Verify Your Email - Kyorime',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">Verify Your Email</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name || 'there'}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Please verify your email address to complete your registration and unlock all features.
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}" 
                           style="background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Verify Email Address
                        </a>
                    </div>
                    <p style="color: #666; font-size: 14px; text-align: center;">
                        Or copy and paste this link in your browser:<br>
                        <span style="color: #06b6d4; word-break: break-all;">${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}</span>
                    </p>
                    <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                        This link will expire in 24 hours. If you didn't create this account, please ignore this email.
                    </p>
                </div>
            </div>
        `
    }),

    passwordReset: (userData, resetToken) => ({
        subject: '🔒 Password Reset Request - Kyorime',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">Password Reset</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name || 'there'}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        We received a request to reset your password. Click the button below to create a new password.
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}" 
                           style="background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Reset Password
                        </a>
                    </div>
                    <p style="color: #666; font-size: 14px; text-align: center;">
                        Or copy and paste this link in your browser:<br>
                        <span style="color: #f59e0b; word-break: break-all;">${process.env.FRONTEND_URL}/reset-password?token=${resetToken}</span>
                    </p>
                    <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                        This link will expire in 1 hour. If you didn't request this, please ignore this email or contact support if you have concerns.
                    </p>
                </div>
            </div>
        `
    }),

    // Competition related emails
    competitionRegistration: (userData, competition) => ({
        subject: `✅ Registration Confirmed - ${competition.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Registration Confirmed!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        You have successfully registered for <strong>${competition.title}</strong>!
                    </p>
                    <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #333; margin-top: 0;">Competition Details:</h3>
                        <table style="width: 100%; color: #666;">
                            <tr><td style="padding: 8px 0;"><strong>Type:</strong></td><td>${competition.type}</td></tr>
                            <tr><td style="padding: 8px 0;"><strong>Start Date:</strong></td><td>${new Date(competition.start_date).toLocaleString()}</td></tr>
                            <tr><td style="padding: 8px 0;"><strong>End Date:</strong></td><td>${new Date(competition.end_date).toLocaleString()}</td></tr>
                            <tr><td style="padding: 8px 0;"><strong>Duration:</strong></td><td>${competition.duration_minutes || 'N/A'} minutes</td></tr>
                        </table>
                    </div>
                    <p style="color: #666; line-height: 1.6;">
                        We'll send you reminder notifications before the competition starts. Make sure to arrive early!
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/quizes-comp/${competition.id}" 
                           style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Competition
                        </a>
                    </div>
                    <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                        Good luck! 🍀
                    </p>
                </div>
            </div>
        `
    }),

    competitionReminder24h: (userData, competition) => ({
        subject: `⏰ Reminder: ${competition.title} starts in 24 hours!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">⏰ Competition Tomorrow!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6; font-size: 18px;">
                        <strong>${competition.title}</strong> starts in <strong style="color: #f59e0b;">24 hours</strong>!
                    </p>
                    <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
                        <p style="color: #92400e; margin: 0; line-height: 1.6;">
                            📅 <strong>Start Time:</strong> ${new Date(competition.start_date).toLocaleString()}<br>
                            ⏱️ <strong>Duration:</strong> ${competition.duration_minutes || 'N/A'} minutes<br>
                            🎯 <strong>Type:</strong> ${competition.type}
                        </p>
                    </div>
                    <p style="color: #666; line-height: 1.6;">
                        Make sure you're prepared and ready to participate. Review the rules and get a good night's sleep!
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/quizes-comp/${competition.id}" 
                           style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Competition Details
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    competitionReminder1h: (userData, competition) => ({
        subject: `🚨 ${competition.title} starts in 1 HOUR!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🚨 Starting Soon!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6; font-size: 20px;">
                        <strong>${competition.title}</strong> starts in <strong style="color: #ef4444;">1 HOUR</strong>!
                    </p>
                    <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                        <p style="color: #991b1b; margin: 0; line-height: 1.6; font-size: 16px;">
                            ⏰ <strong>Start Time:</strong> ${new Date(competition.start_date).toLocaleString()}<br>
                            <strong>Get ready NOW!</strong>
                        </p>
                    </div>
                    <p style="color: #666; line-height: 1.6;">
                        Make sure you're logged in and ready to start as soon as the competition goes live!
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/quizes-comp/${competition.id}" 
                           style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;
                                  font-size: 18px;">
                            Go to Competition 🚀
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    competitionLive: (userData, competition) => ({
        subject: `🔴 LIVE NOW: ${competition.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 32px;">🔴 LIVE NOW!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333; text-align: center;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6; font-size: 22px; text-align: center;">
                        <strong>${competition.title}</strong> is <span style="color: #8b5cf6;"><strong>LIVE NOW</strong></span>!
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/quizes-comp/${competition.id}" 
                           style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); 
                                  color: white; 
                                  padding: 20px 50px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;
                                  font-size: 20px;
                                  animation: pulse 2s infinite;">
                            START COMPETITION NOW! 🚀
                        </a>
                    </div>
                    <p style="color: #666; line-height: 1.6; text-align: center; font-size: 16px;">
                        Don't wait! Click the button above to begin your challenge.
                    </p>
                </div>
            </div>
        `
    }),

    competitionResults: (userData, competition, userResults) => ({
        subject: `🏆 Results Published - ${competition.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🏆 Results Are Out!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        The results for <strong>${competition.title}</strong> have been published!
                    </p>
                    ${userResults ? `
                    <div style="background: #fef3c7; padding: 25px; border-radius: 8px; margin: 20px 0; text-align: center;">
                        <h3 style="color: #92400e; margin-top: 0;">Your Performance</h3>
                        <div style="font-size: 48px; font-weight: bold; color: #f59e0b; margin: 10px 0;">
                            #${userResults.rank}
                        </div>
                        <p style="color: #92400e; margin: 5px 0; font-size: 18px;">
                            Score: <strong>${userResults.score}</strong>
                        </p>
                        ${userResults.rank <= 3 ? `<p style="color: #92400e; margin: 15px 0; font-size: 20px;">🎉 <strong>Congratulations! You're in the Top 3!</strong> 🎉</p>` : ''}
                    </div>
                    ` : ''}
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/quizes-comp/${competition.id}/leaderboard" 
                           style="background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Full Leaderboard
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    competitionAnnouncement: (userData, competition, announcement) => ({
        subject: `📢 Announcement: ${announcement.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">📢 New Announcement</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        There's a new announcement for <strong>${competition.title}</strong>:
                    </p>
                    <div style="background: #ede9fe; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #8b5cf6;">
                        <h3 style="color: #5b21b6; margin-top: 0;">${announcement.title}</h3>
                        <p style="color: #5b21b6; line-height: 1.6; white-space: pre-wrap;">${announcement.content}</p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/quizes-comp/${competition.id}" 
                           style="background: linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Competition
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    competitionDisqualified: (userData, competition, reason) => ({
        subject: `⚠️ Registration Update - ${competition.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">⚠️ Registration Status Update</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name},</h2>
                    <p style="color: #666; line-height: 1.6;">
                        We regret to inform you that your registration for <strong>${competition.title}</strong> has been updated.
                    </p>
                    <div style="background: #fee2e2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
                        <p style="color: #991b1b; margin: 0; line-height: 1.6;">
                            <strong>Reason:</strong> ${reason || 'No reason provided'}
                        </p>
                    </div>
                    <p style="color: #666; line-height: 1.6;">
                        If you believe this is a mistake or have questions, please contact support immediately.
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/support" 
                           style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Contact Support
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // AI Mock Interview emails
    interviewComplete: (userData, interviewData) => ({
        subject: `🎤 Interview Complete - ${interviewData.role || 'Mock Interview'}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🎤 Interview Complete!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Great Job, ${userData.full_name}! 👏</h2>
                    <p style="color: #666; line-height: 1.6;">
                        You've successfully completed your <strong>${interviewData.role || 'Mock Interview'}</strong> session!
                    </p>
                    <div style="background: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #0c4a6e; margin-top: 0;">Session Summary</h3>
                        <p style="color: #075985; margin: 5px 0;"><strong>Duration:</strong> ${interviewData.duration || 'N/A'}</p>
                        <p style="color: #075985; margin: 5px 0;"><strong>Questions Answered:</strong> ${interviewData.questionsCount || 0}</p>
                        ${interviewData.score ? `<p style="color: #075985; margin: 5px 0;"><strong>Overall Score:</strong> ${interviewData.score}/100</p>` : ''}
                    </div>
                    <p style="color: #666; line-height: 1.6;">
                        Your detailed feedback and analysis are ready to view in your dashboard.
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/interview/${interviewData.id}" 
                           style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Feedback
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Quiz completion email
    quizComplete: (userData, quizData) => ({
        subject: `📝 Quiz Complete - ${quizData.title || 'Your Quiz'}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">📝 Quiz Complete!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Well Done, ${userData.full_name}! 🌟</h2>
                    <p style="color: #666; line-height: 1.6;">
                        You've completed <strong>${quizData.title || 'the quiz'}</strong>!
                    </p>
                    <div style="background: #f3e8ff; padding: 25px; border-radius: 8px; margin: 20px 0; text-align: center;">
                        <h3 style="color: #6b21a8; margin-top: 0;">Your Score</h3>
                        <div style="font-size: 48px; font-weight: bold; color: #8b5cf6; margin: 10px 0;">
                            ${quizData.score}/${quizData.totalQuestions}
                        </div>
                        <p style="color: #6b21a8; margin: 5px 0; font-size: 18px;">
                            ${Math.round((quizData.score / quizData.totalQuestions) * 100)}% Correct
                        </p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/quiz/${quizData.id}/results" 
                           style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Detailed Results
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Resume generated email
    resumeGenerated: (userData, resumeData) => ({
        subject: `📄 Your Resume is Ready!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">📄 Resume Ready!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your professional resume has been generated and is ready to download!
                    </p>
                    <div style="background: #d1fae5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #065f46; margin-top: 0;">✅ Resume Details</h3>
                        <p style="color: #047857; margin: 5px 0;"><strong>Template:</strong> ${resumeData.template || 'Professional'}</p>
                        <p style="color: #047857; margin: 5px 0;"><strong>Format:</strong> ${resumeData.format || 'PDF'}</p>
                    </div>
                    <p style="color: #666; line-height: 1.6;">
                        You can download, preview, and share your resume anytime from your dashboard.
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/resume/${resumeData.id}" 
                           style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View & Download Resume
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Cover letter generated
    coverLetterGenerated: (userData, coverLetterData) => ({
        subject: `✉️ Your Cover Letter is Ready!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #ec4899 0%, #db2777 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">✉️ Cover Letter Ready!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your personalized cover letter for <strong>${coverLetterData.company || 'your application'}</strong> is ready!
                    </p>
                    <div style="background: #fce7f3; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #831843; margin-top: 0;">📋 Cover Letter Details</h3>
                        ${coverLetterData.position ? `<p style="color: #9f1239; margin: 5px 0;"><strong>Position:</strong> ${coverLetterData.position}</p>` : ''}
                        <p style="color: #9f1239; margin: 5px 0;"><strong>Tone:</strong> ${coverLetterData.tone || 'Professional'}</p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/cover-letter/${coverLetterData.id}" 
                           style="background: linear-gradient(135deg, #ec4899 0%, #db2777 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Cover Letter
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Coding practice submission
    codingSubmission: (userData, submissionData) => ({
        subject: `💻 Code Submitted - ${submissionData.problemTitle}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">💻 Code Submitted!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your solution for <strong>${submissionData.problemTitle}</strong> has been evaluated!
                    </p>
                    <div style="background: #ffedd5; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #7c2d12; margin-top: 0;">📊 Results</h3>
                        <p style="color: #9a3412; margin: 5px 0;"><strong>Status:</strong> ${submissionData.status || 'Evaluated'}</p>
                        <p style="color: #9a3412; margin: 5px 0;"><strong>Test Cases Passed:</strong> ${submissionData.passedTests}/${submissionData.totalTests}</p>
                        ${submissionData.executionTime ? `<p style="color: #9a3412; margin: 5px 0;"><strong>Execution Time:</strong> ${submissionData.executionTime}ms</p>` : ''}
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/coding-practice/${submissionData.problemId}" 
                           style="background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Detailed Feedback
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Course enrollment
    courseEnrollment: (userData, courseData) => ({
        subject: `🎓 Enrolled in ${courseData.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🎓 Welcome to Your Course!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Congratulations! You've successfully enrolled in <strong>${courseData.title}</strong>!
                    </p>
                    <div style="background: #dbeafe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #1e3a8a; margin-top: 0;">📚 Course Info</h3>
                        ${courseData.lessonsCount ? `<p style="color: #1e40af; margin: 5px 0;"><strong>Lessons:</strong> ${courseData.lessonsCount}</p>` : ''}
                        ${courseData.duration ? `<p style="color: #1e40af; margin: 5px 0;"><strong>Duration:</strong> ${courseData.duration}</p>` : ''}
                        ${courseData.level ? `<p style="color: #1e40af; margin: 5px 0;"><strong>Level:</strong> ${courseData.level}</p>` : ''}
                    </div>
                    <p style="color: #666; line-height: 1.6;">
                        Start learning now and track your progress in real-time!
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/courses/${courseData.id}" 
                           style="background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Start Learning
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Course completion
    courseCompletion: (userData, courseData) => ({
        subject: `🎉 Course Completed - ${courseData.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 32px;">🎉 Congratulations!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333; text-align: center;">Amazing Work, ${userData.full_name}! 🌟</h2>
                    <p style="color: #666; line-height: 1.6; text-align: center; font-size: 18px;">
                        You've successfully completed <strong>${courseData.title}</strong>!
                    </p>
                    <div style="background: #d1fae5; padding: 30px; border-radius: 8px; margin: 20px 0; text-align: center;">
                        <div style="font-size: 72px; margin: 10px 0;">🏆</div>
                        <h3 style="color: #065f46; margin: 10px 0;">Certificate Unlocked!</h3>
                        <p style="color: #047857; margin: 5px 0;">Your certificate is ready to download and share.</p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/courses/${courseData.id}/certificate" 
                           style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;
                                  margin: 5px;">
                            Download Certificate
                        </a>
                        <a href="${process.env.FRONTEND_URL}/dashboard/courses" 
                           style="background: #e5e7eb; 
                                  color: #374151; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;
                                  margin: 5px;">
                            Browse More Courses
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // AI Learning lesson complete
    lessonComplete: (userData, lessonData) => ({
        subject: `✅ Lesson Complete - ${lessonData.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #a855f7 0%, #9333ea 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">✅ Lesson Complete!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Great Progress, ${userData.full_name}! 🚀</h2>
                    <p style="color: #666; line-height: 1.6;">
                        You've completed <strong>${lessonData.title}</strong>!
                    </p>
                    <div style="background: #f3e8ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #6b21a8; margin-top: 0;">📈 Progress</h3>
                        <p style="color: #7e22ce; margin: 5px 0;">Course: ${lessonData.courseName}</p>
                        <p style="color: #7e22ce; margin: 5px 0;">Completion: ${lessonData.progressPercent}%</p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/ai-learning/${lessonData.courseId}" 
                           style="background: linear-gradient(135deg, #a855f7 0%, #9333ea 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Continue Learning
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Presentation generated
    presentationGenerated: (userData, presentationData) => ({
        subject: `🎨 Your Presentation is Ready!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🎨 Presentation Ready!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your AI-generated presentation on <strong>${presentationData.topic}</strong> is ready!
                    </p>
                    <div style="background: #ccfbf1; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #134e4a; margin-top: 0;">📊 Presentation Details</h3>
                        <p style="color: #115e59; margin: 5px 0;"><strong>Slides:</strong> ${presentationData.slideCount || 'N/A'}</p>
                        <p style="color: #115e59; margin: 5px 0;"><strong>Style:</strong> ${presentationData.style || 'Professional'}</p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/presentation/${presentationData.id}" 
                           style="background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Presentation
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Daily task reminder
    dailyTaskReminder: (userData, tasksData) => ({
        subject: `📅 Your Daily Tasks - ${new Date().toLocaleDateString()}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">📅 Today's Tasks</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Good Morning, ${userData.full_name}! ☀️</h2>
                    <p style="color: #666; line-height: 1.6;">
                        You have <strong>${tasksData.pendingCount || 0} tasks</strong> scheduled for today:
                    </p>
                    <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        ${tasksData.tasks && tasksData.tasks.length > 0 ? tasksData.tasks.map(task => `
                            <p style="color: #92400e; margin: 10px 0; padding: 10px; background: white; border-radius: 5px;">
                                ✓ ${task.title}
                            </p>
                        `).join('') : '<p style="color: #92400e;">No tasks for today</p>'}
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/tasks" 
                           style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View All Tasks
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    dailyTaskCompleted: (userData, taskData) => ({
        subject: `✅ Task Completed - ${taskData.title || 'Daily Task'}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">✅ Task Completed!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Great work, ${userData.full_name || 'there'}! 🎯</h2>
                    <p style="color: #666; line-height: 1.6;">
                        You completed: <strong>${taskData.title || 'Daily Task'}</strong>
                    </p>
                    <p style="color: #666; line-height: 1.6;">
                        Keep your consistency streak going and finish more tasks to boost your readiness score.
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard" 
                           style="background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%); 
                                  color: white; 
                                  padding: 14px 32px; 
                                  text-decoration: none; 
                                  border-radius: 6px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Open Dashboard
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Job readiness assessment complete
    assessmentComplete: (userData, assessmentData) => ({
        subject: `📊 Assessment Complete - Job Readiness`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">📊 Assessment Complete!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your job readiness assessment has been completed and scored!
                    </p>
                    <div style="background: #e0e7ff; padding: 25px; border-radius: 8px; margin: 20px 0; text-align: center;">
                        <h3 style="color: #312e81; margin-top: 0;">Your Readiness Score</h3>
                        <div style="font-size: 48px; font-weight: bold; color: #6366f1; margin: 10px 0;">
                            ${assessmentData.score}%
                        </div>
                        <p style="color: #3730a3; margin: 5px 0; font-size: 16px;">
                            ${assessmentData.level || 'Good'} Level
                        </p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/job-readiness/${assessmentData.id}" 
                           style="background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Detailed Report
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    projectIdeasGenerated: (userData, ideasData) => ({
        subject: `💡 Your Project Ideas Are Ready`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">💡 Ideas Generated!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name || 'there'}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        We generated <strong>${ideasData.ideasCount || 0} project ideas</strong> for your <strong>${ideasData.skillLevel || 'selected'}</strong> level.
                    </p>
                    <p style="color: #666; line-height: 1.6;">
                        Interests: ${ideasData.interests || 'N/A'}
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/ai-tools/project-idea-generator" 
                           style="background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%); 
                                  color: white; 
                                  padding: 14px 32px; 
                                  text-decoration: none; 
                                  border-radius: 6px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Ideas
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    resumeReadinessAnalyzed: (userData, analysisData) => ({
        subject: `📈 Resume Readiness Report Ready`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">📈 Report Generated</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name || 'there'}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your resume has been analyzed for the role: <strong>${analysisData.role || 'Target Role'}</strong>
                    </p>
                    <p style="color: #666; line-height: 1.6;">
                        Readiness Score: <strong>${analysisData.score || 0}</strong>
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/ai-tools/resume-readiness" 
                           style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); 
                                  color: white; 
                                  padding: 14px 32px; 
                                  text-decoration: none; 
                                  border-radius: 6px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Report
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    competitionSubmissionReceived: (userData, submissionData) => ({
        subject: `📨 Competition Submission Received`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">📨 Submission Received</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name || 'there'}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your responses for <strong>${submissionData.competitionTitle || 'Competition'}</strong> were submitted successfully.
                    </p>
                    <p style="color: #666; line-height: 1.6;">
                        Score: <strong>${submissionData.totalScore || 0}/${submissionData.totalPossibleScore || 0}</strong>
                    </p>
                    <p style="color: #666; line-height: 1.6;">
                        Time Taken: <strong>${submissionData.timeTaken || 0} seconds</strong>
                    </p>
                </div>
            </div>
        `
    }),

    competitionRegistrationCancelled: (userData, cancelData) => ({
        subject: `❌ Competition Registration Cancelled`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">❌ Registration Cancelled</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name || 'there'}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your registration for <strong>${cancelData.competitionTitle || 'Competition'}</strong> has been cancelled.
                    </p>
                    <p style="color: #666; line-height: 1.6;">
                        Reason: <strong>${cancelData.reason || 'User requested cancellation'}</strong>
                    </p>
                </div>
            </div>
        `
    }),

    // Skill certification earned
    skillCertification: (userData, skillData) => ({
        subject: `🏅 Skill Certified - ${skillData.skillName}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 32px;">🏅 Skill Certified!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333; text-align: center;">Congratulations, ${userData.full_name}! 🎉</h2>
                    <p style="color: #666; line-height: 1.6; text-align: center; font-size: 18px;">
                        You've earned certification in <strong>${skillData.skillName}</strong>!
                    </p>
                    <div style="background: #fef3c7; padding: 30px; border-radius: 8px; margin: 20px 0; text-align: center;">
                        <div style="font-size: 72px; margin: 10px 0;">🏆</div>
                        <h3 style="color: #92400e; margin: 10px 0;">${skillData.level || 'Advanced'} Level</h3>
                        <p style="color: #b45309; margin: 5px 0;">Score: ${skillData.score || 'N/A'}%</p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/skills/${skillData.id}/certificate" 
                           style="background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Certificate
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Portfolio showcase created
    portfolioCreated: (userData, portfolioData) => ({
        subject: `🌐 Your Portfolio is Live!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🌐 Portfolio Live!</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Amazing, ${userData.full_name}! 🎨</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your portfolio website is now live and ready to share with employers!
                    </p>
                    <div style="background: #f3e8ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #6b21a8; margin-top: 0;">🔗 Your Portfolio URL</h3>
                        <p style="color: #7e22ce; margin: 10px 0; word-break: break-all; background: white; padding: 10px; border-radius: 5px;">
                            ${portfolioData.url || process.env.FRONTEND_URL + '/portfolio/' + userData.id}
                        </p>
                    </div>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${portfolioData.url || process.env.FRONTEND_URL + '/portfolio/' + userData.id}" 
                           style="background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Portfolio
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Profile update confirmation
    profileUpdated: (userData, changes) => ({
        subject: `✅ Profile Updated Successfully`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">✅ Profile Updated</h1>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${userData.full_name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your profile has been successfully updated.
                    </p>
                    ${changes && changes.length > 0 ? `
                        <div style="background: #e0f2fe; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <h3 style="color: #0c4a6e; margin-top: 0;">Changes Made:</h3>
                            ${changes.map(change => `
                                <p style="color: #075985; margin: 5px 0;">• ${change}</p>
                            `).join('')}
                        </div>
                    ` : ''}
                    <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                        If you didn't make these changes, please contact support immediately.
                    </p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL}/dashboard/profile" 
                           style="background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            View Profile
                        </a>
                    </div>
                </div>
            </div>
        `
    }),

    // Placement Officer Account Created
    placementOfficerCredentials: (officerData) => ({
        subject: '🎓 Your Kyorime Placement Officer Account - Login Credentials',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🎓 Welcome to Kyorime</h1>
                    <p style="color: white; opacity: 0.9; margin: 10px 0 0 0;">Placement Officer Portal</p>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${officerData.name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your Placement Officer account has been successfully created for <strong>${officerData.college}</strong>. 
                        You can now access the Placement Officer Portal to manage and track your college students' performance.
                    </p>
                    
                    <div style="background: #dbeafe; padding: 25px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #2563EB;">
                        <h3 style="color: #1e40af; margin-top: 0; margin-bottom: 15px;">🔐 Your Login Credentials</h3>
                        <div style="background: white; padding: 15px; border-radius: 6px; margin: 10px 0;">
                            <p style="margin: 0; color: #666; font-size: 13px;">Email:</p>
                            <p style="margin: 5px 0 0 0; color: #1e40af; font-size: 16px; font-weight: bold; word-break: break-all;">
                                ${officerData.email}
                            </p>
                        </div>
                        <div style="background: white; padding: 15px; border-radius: 6px; margin: 10px 0;">
                            <p style="margin: 0; color: #666; font-size: 13px;">Password:</p>
                            <p style="margin: 5px 0 0 0; color: #1e40af; font-size: 16px; font-weight: bold; font-family: 'Courier New', monospace;">
                                ${officerData.password}
                            </p>
                        </div>
                    </div>

                    <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #f59e0b;">
                        <p style="color: #92400e; margin: 0; font-size: 14px; line-height: 1.6;">
                            <strong>⚠️ Important Security Notice:</strong><br>
                            Please change your password immediately after your first login. Keep your credentials secure and do not share them with anyone.
                        </p>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL || 'https://kyorime-app.vercel.app'}/placement-officer/login" 
                           style="background: linear-gradient(135deg, #2563EB 0%, #1E40AF 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Login to Portal
                        </a>
                    </div>

                    <h3 style="color: #333; margin-top: 30px;">📊 What You Can Do:</h3>
                    <ul style="color: #666; line-height: 1.8; padding-left: 20px;">
                        <li>View and track all students from your college</li>
                        <li>Monitor student performance across assessments and competitions</li>
                        <li>Generate detailed reports and analytics</li>
                        <li>Send announcements to your college students</li>
                        <li>Export student data for placement purposes</li>
                        <li>View competition participation and results</li>
                    </ul>

                    <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                        If you have any questions or need assistance, please contact the system administrator.
                    </p>
                </div>
                <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
                    <p style="margin: 0;">This is an automated email from Kyorime Platform</p>
                    <p style="margin: 5px 0 0 0;">Please do not reply to this email</p>
                </div>
            </div>
        `
    }),

    // Placement Officer Password Reset
    placementOfficerPasswordReset: (officerData) => ({
        subject: '🔐 Kyorime - Your Password Has Been Reset',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">🔐 Password Reset</h1>
                    <p style="color: white; opacity: 0.9; margin: 10px 0 0 0;">Placement Officer Portal</p>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${officerData.name}! 👋</h2>
                    <p style="color: #666; line-height: 1.6;">
                        Your Placement Officer account password has been reset by the administrator for <strong>${officerData.college}</strong>.
                    </p>
                    
                    <div style="background: #fee2e2; padding: 25px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #EF4444;">
                        <h3 style="color: #991b1b; margin-top: 0; margin-bottom: 15px;">🔑 Your New Login Credentials</h3>
                        <div style="background: white; padding: 15px; border-radius: 6px; margin: 10px 0;">
                            <p style="margin: 0; color: #666; font-size: 13px;">Email:</p>
                            <p style="margin: 5px 0 0 0; color: #991b1b; font-size: 16px; font-weight: bold; word-break: break-all;">
                                ${officerData.email}
                            </p>
                        </div>
                        <div style="background: white; padding: 15px; border-radius: 6px; margin: 10px 0;">
                            <p style="margin: 0; color: #666; font-size: 13px;">New Password:</p>
                            <p style="margin: 5px 0 0 0; color: #991b1b; font-size: 16px; font-weight: bold; font-family: 'Courier New', monospace;">
                                ${officerData.password}
                            </p>
                        </div>
                    </div>

                    <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 25px 0; border-left: 4px solid #f59e0b;">
                        <p style="color: #92400e; margin: 0; font-size: 14px; line-height: 1.6;">
                            <strong>⚠️ Important Security Notice:</strong><br>
                            Please login and change your password immediately. Keep your credentials secure and do not share them with anyone. For security reasons, this is a one-time password reset.
                        </p>
                    </div>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL || 'https://kyorime-app.vercel.app'}/placement-officer/login" 
                           style="background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Login to Portal
                        </a>
                    </div>

                    <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                        If you didn't request this password reset or have concerns, please contact the system administrator immediately.
                    </p>
                </div>
                <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
                    <p style="margin: 0;">This is an automated email from Kyorime Platform</p>
                    <p style="margin: 5px 0 0 0;">Please do not reply to this email</p>
                </div>
            </div>
        `
    }),

    // Placement Officer Announcement to Students
    officerAnnouncement: (data) => ({
        subject: `📢 ${data.announcement.priority === 'urgent' ? '🚨 URGENT: ' : data.announcement.priority === 'high' ? '⚠️ IMPORTANT: ' : ''}${data.announcement.title}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5;">
                <div style="background: linear-gradient(135deg, ${
                    data.announcement.priority === 'urgent' ? '#DC2626 0%, #991B1B 100%' :
                    data.announcement.priority === 'high' ? '#F59E0B 0%, #D97706 100%' :
                    '#3B82F6 0%, #2563EB 100%'
                }); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">📢 College Announcement</h1>
                    <p style="color: white; opacity: 0.9; margin: 10px 0 0 0;">${data.collegeName}</p>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px;">
                    <h2 style="color: #333;">Hi ${data.full_name || 'Student'}! 👋</h2>
                    
                    ${data.announcement.priority === 'urgent' || data.announcement.priority === 'high' ? `
                        <div style="background: ${data.announcement.priority === 'urgent' ? '#fee2e2' : '#fef3c7'}; padding: 15px; border-radius: 8px; margin: 20px 0; border-left: 4px solid ${data.announcement.priority === 'urgent' ? '#DC2626' : '#F59E0B'};">
                            <p style="color: ${data.announcement.priority === 'urgent' ? '#991b1b' : '#92400e'}; margin: 0; font-weight: bold; font-size: 14px;">
                                ${data.announcement.priority === 'urgent' ? '🚨 URGENT ANNOUNCEMENT' : '⚠️ IMPORTANT ANNOUNCEMENT'}
                            </p>
                        </div>
                    ` : ''}
                    
                    <p style="color: #666; line-height: 1.6;">
                        Your Placement Officer, <strong>${data.officerName}</strong>, has sent you an important announcement:
                    </p>
                    
                    <div style="background: #f9fafb; padding: 25px; border-radius: 8px; margin: 25px 0; border-left: 4px solid ${
                        data.announcement.priority === 'urgent' ? '#DC2626' :
                        data.announcement.priority === 'high' ? '#F59E0B' :
                        '#3B82F6'
                    };">
                        <h3 style="color: #111827; margin-top: 0; margin-bottom: 15px; font-size: 20px;">${data.announcement.title}</h3>
                        <div style="color: #374151; line-height: 1.8; white-space: pre-wrap; font-size: 15px;">
                            ${data.announcement.message}
                        </div>
                    </div>
                    
                    <p style="color: #666; font-size: 14px; margin-top: 25px;">
                        <strong>From:</strong> ${data.officerName}<br>
                        <strong>College:</strong> ${data.collegeName}<br>
                        <strong>Priority:</strong> <span style="color: ${
                            data.announcement.priority === 'urgent' ? '#DC2626' :
                            data.announcement.priority === 'high' ? '#F59E0B' :
                            data.announcement.priority === 'low' ? '#6B7280' :
                            '#3B82F6'
                        }; font-weight: bold; text-transform: uppercase;">${data.announcement.priority}</span>
                    </p>
                    
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${process.env.FRONTEND_URL || 'https://kyorime-app.vercel.app'}/dashboard" 
                           style="background: linear-gradient(135deg, #3B82F6 0%, #2563EB 100%); 
                                  color: white; 
                                  padding: 15px 40px; 
                                  text-decoration: none; 
                                  border-radius: 5px; 
                                  display: inline-block;
                                  font-weight: bold;">
                            Open Dashboard
                        </a>
                    </div>
                    
                    <p style="color: #999; font-size: 12px; margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px;">
                        This announcement was sent by your college placement officer. For questions, please contact your placement cell directly.
                    </p>
                </div>
                <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
                    <p style="margin: 0;">This is an automated email from Kyorime Platform</p>
                    <p style="margin: 5px 0 0 0;">Please do not reply to this email</p>
                </div>
            </div>
        `
    })
};

// Main email sending function
const sendEmail = async (to, template, data) => {
    try {
        const templateFn = templates[template];
        if (typeof templateFn !== 'function') {
            throw new Error(`Unknown email template: ${template}`);
        }

        const payloadData = data || {};
        const userData = {
            ...payloadData,
            email: payloadData.email || to,
            full_name: payloadData.full_name || payloadData.userName || payloadData.name || 'there'
        };

        let templatePayload = payloadData;
        let templateExtra = undefined;

        switch (template) {
            case 'competitionRegistration':
            case 'competitionReminder24h':
            case 'competitionReminder1h':
            case 'competitionLive':
                templatePayload = payloadData.competition || payloadData;
                break;
            case 'competitionResults':
                templatePayload = payloadData.competition || payloadData;
                templateExtra = payloadData.userResults || payloadData.result || payloadData;
                break;
            case 'competitionAnnouncement':
                templatePayload = payloadData.competition || payloadData;
                templateExtra = payloadData.announcement || payloadData;
                break;
            case 'competitionDisqualified':
                templatePayload = payloadData.competition || payloadData;
                templateExtra = payloadData.reason || payloadData.disqualificationReason || 'No reason provided';
                break;
            case 'interviewComplete':
                templatePayload = payloadData.interviewData || {
                    id: payloadData.interviewId || payloadData.id,
                    role: payloadData.role,
                    duration: payloadData.duration,
                    questionsCount: payloadData.questionsAnswered || payloadData.questionsCount,
                    score: payloadData.overallScore || payloadData.score
                };
                break;
            case 'quizComplete':
                templatePayload = payloadData.quizData || {
                    id: payloadData.quizId || payloadData.id,
                    title: payloadData.quizTitle || payloadData.title || 'Quiz',
                    score: payloadData.score || 0,
                    totalQuestions: payloadData.totalQuestions || payloadData.total || 0
                };
                break;
            case 'resumeGenerated':
                templatePayload = payloadData.resumeData || {
                    id: payloadData.resumeId || payloadData.id,
                    title: payloadData.resumeTitle || payloadData.title,
                    template: payloadData.templateName || payloadData.template,
                    format: payloadData.format
                };
                break;
            case 'coverLetterGenerated':
                templatePayload = payloadData.coverLetterData || {
                    id: payloadData.coverLetterId || payloadData.id,
                    company: payloadData.companyName || payloadData.company,
                    position: payloadData.jobTitle || payloadData.position,
                    tone: payloadData.tone
                };
                break;
            case 'codingSubmission':
                templatePayload = payloadData.submissionData || {
                    problemId: payloadData.problemId,
                    problemTitle: payloadData.problemTitle,
                    status: payloadData.status,
                    passedTests: payloadData.passedTests,
                    totalTests: payloadData.totalTests,
                    executionTime: payloadData.executionTime
                };
                break;
            case 'courseEnrollment':
            case 'courseCompletion':
                templatePayload = payloadData.courseData || {
                    id: payloadData.courseId || payloadData.id,
                    title: payloadData.courseTitle || payloadData.title,
                    lessonsCount: payloadData.lessonCount || payloadData.lessonsCount,
                    duration: payloadData.duration,
                    level: payloadData.level,
                    completedDate: payloadData.completedDate
                };
                break;
            case 'lessonComplete':
                templatePayload = payloadData.lessonData || payloadData;
                break;
            case 'presentationGenerated':
                templatePayload = payloadData.presentationData || {
                    id: payloadData.presentationId || payloadData.id,
                    topic: payloadData.presentationTitle || payloadData.topic,
                    slideCount: payloadData.slideCount,
                    style: payloadData.theme || payloadData.style
                };
                break;
            case 'dailyTaskReminder':
                templatePayload = payloadData.tasksData || {
                    pendingCount: payloadData.pendingCount,
                    tasks: payloadData.tasks || []
                };
                break;
            case 'assessmentComplete':
                templatePayload = payloadData.assessmentData || {
                    id: payloadData.assessmentId || payloadData.id,
                    score: payloadData.score,
                    level: payloadData.level
                };
                break;
            case 'skillCertification':
                templatePayload = payloadData.skillData || payloadData;
                break;
            case 'portfolioCreated':
                templatePayload = payloadData.portfolioData || payloadData;
                break;
            case 'profileUpdated':
                templatePayload = payloadData.changes || payloadData;
                break;
            default:
                templatePayload = payloadData;
                break;
        }

        const emailContent = templateFn.length >= 3
            ? templateFn(userData, templatePayload, templateExtra)
            : templateFn.length === 2
                ? templateFn(userData, templatePayload)
                : templateFn(userData);
        
        const mailOptions = {
            from: `"Kyorime" <${process.env.SMTP_USER}>`,
            to: to,
            subject: emailContent.subject,
            html: emailContent.html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(`✅ Email sent: ${template} to ${to} - MessageID: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error(`❌ Email sending failed: ${template} to ${to}`, error);
        return { success: false, error: error.message };
    }
};

// Bulk email sending
const sendBulkEmails = async (recipients, template, getData) => {
    const results = [];
    
    for (const recipient of recipients) {
        const data = typeof getData === 'function' ? getData(recipient) : getData;
        const result = await sendEmail(recipient.email, template, data);
        results.push({ email: recipient.email, ...result });
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    return results;
};

module.exports = {
    sendEmail,
    sendBulkEmails,
    templates
};
