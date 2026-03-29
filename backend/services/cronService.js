const cron = require('node-cron');
const { supabaseAdmin } = require('../src/config/supabase');
const { sendEmail, sendBulkEmails } = require('../src/services/emailService');
const { emitPlacementOfficerEvent } = require('../src/services/placementOfficerEvents');

// Competition reminder and status update jobs
class CronService {
    constructor() {
        this.jobs = [];
    }

    // Start all cron jobs
    start() {
        console.log('🕒 Starting cron jobs...');
        
        // Run every 5 minutes - check for competitions needing reminders or status updates
        this.jobs.push(
            cron.schedule('*/5 * * * *', async () => {
                await this.checkCompetitionReminders();
                await this.updateCompetitionStatuses();
            })
        );

        // Run every hour - cleanup expired tokens
        this.jobs.push(
            cron.schedule('0 * * * *', async () => {
                await this.cleanupExpiredTokens();
            })
        );

        // Run daily at 8 AM - send daily task reminders
        this.jobs.push(
            cron.schedule('0 8 * * *', async () => {
                await this.sendDailyTaskReminders();
            })
        );

        // Run every hour - send placement officer announcement reminders
        this.jobs.push(
            cron.schedule('0 * * * *', async () => {
                await this.sendOfficerAnnouncementReminders();
            })
        );

        console.log('✅ Cron jobs started successfully');
    }

    // Send scheduled officer announcement reminders every 24h until expiry
    async sendOfficerAnnouncementReminders() {
        try {
            const now = new Date();
            const nowIso = now.toISOString();

            const { data: dueAnnouncements, error } = await supabaseAdmin
                .from('officer_announcements')
                .select('id, college_name, title, message, priority, scheduled_at, expires_at, status')
                .eq('status', 'published')
                .lte('scheduled_at', nowIso)
                .or(`expires_at.is.null,expires_at.gt.${nowIso}`);

            if (error) {
                console.error('❌ Error fetching due officer reminders:', error);
                return;
            }

            if (!dueAnnouncements || dueAnnouncements.length === 0) {
                return;
            }

            for (const announcement of dueAnnouncements) {
                try {
                    const { data: students, error: studentsError } = await supabaseAdmin
                        .from('user_profiles')
                        .select('id, full_name, email')
                        .ilike('college_name', announcement.college_name)
                        .eq('role', 'student')
                        .not('id', 'is', null);

                    if (studentsError) {
                        console.error('❌ Error fetching students for reminder:', studentsError);
                        continue;
                    }

                    const recipients = students || [];
                    if (recipients.length > 0) {
                        const notifications = recipients.map((student) => ({
                            user_id: student.id,
                            type: 'officer_announcement_reminder',
                            title: `⏰ Reminder: ${announcement.title}`,
                            message: announcement.message,
                            priority: announcement.priority || 'normal'
                        }));

                        await supabaseAdmin
                            .from('user_notifications')
                            .insert(notifications);

                        const emailRecipients = recipients.filter((student) => !!student.email);
                        if (emailRecipients.length > 0) {
                            await sendBulkEmails(
                                emailRecipients,
                                'officerAnnouncement',
                                (student) => ({
                                    ...student,
                                    announcement: {
                                        title: `Reminder: ${announcement.title}`,
                                        message: announcement.message,
                                        priority: announcement.priority || 'normal'
                                    },
                                    officerName: 'Placement Officer',
                                    collegeName: announcement.college_name
                                })
                            );
                        }
                    }

                    const nextReminderAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
                    const expiresAt = announcement.expires_at ? new Date(announcement.expires_at) : null;
                    const nextScheduled = expiresAt && nextReminderAt > expiresAt ? null : nextReminderAt.toISOString();

                    await supabaseAdmin
                        .from('officer_announcements')
                        .update({
                            scheduled_at: nextScheduled,
                            status: expiresAt && expiresAt <= now ? 'expired' : 'published'
                        })
                        .eq('id', announcement.id);

                    emitPlacementOfficerEvent('announcement-reminder-sent', {
                        college: announcement.college_name,
                        announcementId: announcement.id,
                        recipients: recipients.length
                    });

                    console.log(`✅ Reminder sent for officer announcement ${announcement.id} to ${recipients.length} students`);
                } catch (announcementError) {
                    console.error(`❌ Error processing officer reminder ${announcement.id}:`, announcementError);
                }
            }
        } catch (error) {
            console.error('❌ Error in sendOfficerAnnouncementReminders:', error);
        }
    }

    // Stop all cron jobs
    stop() {
        this.jobs.forEach(job => job.stop());
        console.log('⏸️ All cron jobs stopped');
    }

    // Check and send competition reminders
    async checkCompetitionReminders() {
        try {
            const now = new Date();
            const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
            const in1Hour = new Date(now.getTime() + 60 * 60 * 1000);

            // Get competitions starting in ~24 hours (±5 minutes window)
            const { data: competitions24h, error: error24h } = await supabaseAdmin
                .from('competitions')
                .select('*')
                .eq('status', 'upcoming')
                .gte('start_date', new Date(in24Hours.getTime() - 5 * 60 * 1000).toISOString())
                .lte('start_date', new Date(in24Hours.getTime() + 5 * 60 * 1000).toISOString())
                .eq('reminder_24h_sent', false);

            if (!error24h && competitions24h && competitions24h.length > 0) {
                for (const competition of competitions24h) {
                    await this.send24HourReminder(competition);
                }
            }

            // Get competitions starting in ~1 hour (±5 minutes window)
            const { data: competitions1h, error: error1h } = await supabaseAdmin
                .from('competitions')
                .select('*')
                .eq('status', 'upcoming')
                .gte('start_date', new Date(in1Hour.getTime() - 5 * 60 * 1000).toISOString())
                .lte('start_date', new Date(in1Hour.getTime() + 5 * 60 * 1000).toISOString())
                .eq('reminder_1h_sent', false);

            if (!error1h && competitions1h && competitions1h.length > 0) {
                for (const competition of competitions1h) {
                    await this.send1HourReminder(competition);
                }
            }

            // Get competitions that should be starting now (±2 minutes window)
            const { data: competitionsLive, error: errorLive } = await supabaseAdmin
                .from('competitions')
                .select('*')
                .eq('status', 'upcoming')
                .gte('start_date', new Date(now.getTime() - 2 * 60 * 1000).toISOString())
                .lte('start_date', new Date(now.getTime() + 2 * 60 * 1000).toISOString())
                .eq('live_notification_sent', false);

            if (!errorLive && competitionsLive && competitionsLive.length > 0) {
                for (const competition of competitionsLive) {
                    await this.sendLiveNotification(competition);
                }
            }

        } catch (error) {
            console.error('❌ Error in checkCompetitionReminders:', error);
        }
    }

    // Send 24-hour reminder
    async send24HourReminder(competition) {
        try {
            console.log(`📧 Sending 24h reminder for: ${competition.title}`);

            // Get all registered participants
            const { data: registrations } = await supabaseAdmin
                .from('competition_registrations')
                .select(`
                    user_id,
                    users:user_id (
                        id,
                        email,
                        full_name
                    )
                `)
                .eq('competition_id', competition.id)
                .in('status', ['registered', 'waitlisted']);

            if (registrations && registrations.length > 0) {
                // Send emails
                await sendBulkEmails(
                    registrations.map(r => r.users),
                    'competitionReminder24h',
                    { ...registrations[0].users, competition }
                );

                // Mark as sent
                await supabaseAdmin
                    .from('competitions')
                    .update({ reminder_24h_sent: true })
                    .eq('id', competition.id);

                console.log(`✅ 24h reminder sent to ${registrations.length} participants`);
            }
        } catch (error) {
            console.error(`❌ Error sending 24h reminder for ${competition.id}:`, error);
        }
    }

    // Send 1-hour reminder
    async send1HourReminder(competition) {
        try {
            console.log(`📧 Sending 1h reminder for: ${competition.title}`);

            const { data: registrations } = await supabaseAdmin
                .from('competition_registrations')
                .select(`
                    user_id,
                    users:user_id (
                        id,
                        email,
                        full_name
                    )
                `)
                .eq('competition_id', competition.id)
                .in('status', ['registered', 'waitlisted']);

            if (registrations && registrations.length > 0) {
                await sendBulkEmails(
                    registrations.map(r => r.users),
                    'competitionReminder1h',
                    { ...registrations[0].users, competition }
                );

                await supabaseAdmin
                    .from('competitions')
                    .update({ reminder_1h_sent: true })
                    .eq('id', competition.id);

                console.log(`✅ 1h reminder sent to ${registrations.length} participants`);
            }
        } catch (error) {
            console.error(`❌ Error sending 1h reminder for ${competition.id}:`, error);
        }
    }

    // Send live notification
    async sendLiveNotification(competition) {
        try {
            console.log(`📧 Sending LIVE notification for: ${competition.title}`);

            const { data: registrations } = await supabaseAdmin
                .from('competition_registrations')
                .select(`
                    user_id,
                    users:user_id (
                        id,
                        email,
                        full_name
                    )
                `)
                .eq('competition_id', competition.id)
                .in('status', ['registered', 'waitlisted']);

            if (registrations && registrations.length > 0) {
                await sendBulkEmails(
                    registrations.map(r => r.users),
                    'competitionLive',
                    { ...registrations[0].users, competition }
                );

                await supabaseAdmin
                    .from('competitions')
                    .update({ live_notification_sent: true })
                    .eq('id', competition.id);

                console.log(`✅ LIVE notification sent to ${registrations.length} participants`);
            }
        } catch (error) {
            console.error(`❌ Error sending LIVE notification for ${competition.id}:`, error);
        }
    }

    // Update competition statuses based on dates
    async updateCompetitionStatuses() {
        try {
            const now = new Date();

            // Update upcoming → active (competitions that have started)
            const { data: toActive } = await supabaseAdmin
                .from('competitions')
                .update({ status: 'active' })
                .eq('status', 'upcoming')
                .lte('start_date', now.toISOString())
                .select();

            if (toActive && toActive.length > 0) {
                console.log(`🟢 Updated ${toActive.length} competitions to active`);
            }

            // Update active → completed (competitions that have ended)
            const { data: toCompleted } = await supabaseAdmin
                .from('competitions')
                .update({ status: 'completed' })
                .eq('status', 'active')
                .lte('end_date', now.toISOString())
                .select();

            if (toCompleted && toCompleted.length > 0) {
                console.log(`🏁 Updated ${toCompleted.length} competitions to completed`);
            }

        } catch (error) {
            console.error('❌ Error in updateCompetitionStatuses:', error);
        }
    }

    // Cleanup expired tokens (password reset, email verification, etc.)
    async cleanupExpiredTokens() {
        try {
            const now = new Date();

            // This would depend on how you store tokens
            // Example if you have a tokens table:
            /*
            await supabaseAdmin
                .from('tokens')
                .delete()
                .lt('expires_at', now.toISOString());
            */

            console.log('🧹 Token cleanup completed');
        } catch (error) {
            console.error('❌ Error in cleanupExpiredTokens:', error);
        }
    }

    // Send daily task reminders to users with pending tasks
    async sendDailyTaskReminders() {
        try {
            console.log('📧 Sending daily task reminders...');
            const today = new Date().toISOString().split('T')[0];

            // Get all users with pending tasks for today
            const { data: tasksWithUsers, error } = await supabaseAdmin
                .from('daily_tasks')
                .select(`
                    *,
                    users!inner (
                        id,
                        email,
                        full_name
                    )
                `)
                .eq('generated_date', today)
                .eq('status', 'Pending');

            if (error) throw error;

            if (!tasksWithUsers || tasksWithUsers.length === 0) {
                console.log('No pending tasks for today');
                return;
            }

            // Group tasks by user
            const userTasksMap = {};
            tasksWithUsers.forEach(task => {
                const userId = task.user_id;
                if (!userTasksMap[userId]) {
                    userTasksMap[userId] = {
                        user: task.users,
                        tasks: []
                    };
                }
                userTasksMap[userId].tasks.push({
                    title: task.title,
                    type: task.task_type,
                    priority: task.priority,
                    difficulty: task.difficulty
                });
            });

            // Send emails to users
            let emailsSent = 0;
            for (const userId in userTasksMap) {
                const { user, tasks } = userTasksMap[userId];
                
                try {
                    await sendEmail(user.email, 'dailyTaskReminder', {
                        userName: user.full_name,
                        taskCount: tasks.length,
                        tasks: tasks.map(t => `${t.title} (${t.priority})`).join(', ')
                    });
                    emailsSent++;
                } catch (emailError) {
                    console.error(`Failed to send reminder to ${user.email}:`, emailError);
                }
            }

            console.log(`✅ Sent ${emailsSent} daily task reminder emails`);
        } catch (error) {
            console.error('❌ Error in sendDailyTaskReminders:', error);
        }
    }
}

// Singleton instance
const cronService = new CronService();

module.exports = cronService;
