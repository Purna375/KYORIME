const { supabaseAdmin } = require('../config/supabase');
const { success: successResponse, error: errorResponse } = require('../utils/response');
const { sendEmail } = require('../services/emailService');
const { subscribeAdminEvents: subscribeEvents, emitAdminEvent } = require('../services/adminEvents');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@kyorime.com';
let runtimeAdminPasswordHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10);

/**
 * Get dashboard stats
 */
const getDashboardStats = async (req, res) => {
    try {
        // 1. Total Students (Check user_profiles, fallback to users table)
        let { count: userCount, error: userError } = await supabaseAdmin
            .from('user_profiles')
            .select('*', { count: 'exact', head: true });

        if (!userCount || userCount === 0) {
            const { count: fallbackCount } = await supabaseAdmin
                .from('users')
                .select('*', { count: 'exact', head: true });
            userCount = fallbackCount || 0;
        }

        if (userError && userError.code !== 'PGRST116') throw userError;

        // 2. Active Competitions
        const { count: activeCompCount, error: compError } = await supabaseAdmin
            .from('competitions')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'active');

        if (compError) throw compError;

        // 3. Resumes Generated
        const { count: resumeCount } = await supabaseAdmin
            .from('resumes')
            .select('*', { count: 'exact', head: true });

        // 4. Assessments Taken
        const { count: assessmentCount } = await supabaseAdmin
            .from('job_readiness_sessions')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'completed');

        // 5. Real Recent Activity (Recent Signups)
        const { data: recentSignups } = await supabaseAdmin
            .from('user_profiles')
            .select('id, full_name, created_at')
            .order('created_at', { ascending: false })
            .limit(5);

        const recentActivities = (recentSignups || []).map(user => ({
            id: user.id,
            type: 'signup',
            message: `New student ${user.full_name || 'Anonymous'} joined`,
            time: new Date(user.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));

        return res.status(200).json({
            success: true,
            data: {
                stats: {
                    totalStudents: userCount || 0,
                    activeCompetitions: activeCompCount || 0,
                    totalResumes: resumeCount || 0,
                    assessmentsTaken: assessmentCount || 0,
                    serverStatus: "Healthy"
                },
                recentActivities
            }
        });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return errorResponse(res, 'Failed to fetch dashboard stats', 500);
    }
};

/**
 * Get detailed analytics for charts
 */
const getAnalytics = async (req, res) => {
    try {
        // 1. User Growth (last 6 months)
        const { data: users, error: userError } = await supabaseAdmin
            .from('user_profiles')
            .select('created_at');

        if (userError) throw userError;

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentMonthIndex = new Date().getMonth();

        // Calculate the last 6 months (including current)
        const last6Months = [];
        for (let i = 5; i >= 0; i--) {
            let monthIdx = currentMonthIndex - i;
            if (monthIdx < 0) monthIdx += 12; // Wrap around to previous year
            last6Months.push(months[monthIdx]);
        }

        const growthMap = {};
        users.forEach(u => {
            const date = new Date(u.created_at);
            const month = months[date.getMonth()];
            if (last6Months.includes(month)) {
                growthMap[month] = (growthMap[month] || 0) + 1;
            }
        });

        const userGrowthData = last6Months.map(m => ({
            name: m,
            users: growthMap[m] || 0
        }));

        // 2. Skill Distribution
        const { data: branches, error: branchError } = await supabaseAdmin
            .from('user_profiles')
            .select('branch');

        const branchStats = {};
        branches?.forEach(b => {
            if (b.branch) {
                branchStats[b.branch] = (branchStats[b.branch] || 0) + 1;
            }
        });

        let skillData = Object.keys(branchStats).map(key => ({
            name: key,
            count: branchStats[key]
        })).sort((a, b) => b.count - a.count).slice(0, 5);

        // 3. Overall Readiness (Fixing table name and column)
        const { data: assessments, error: assessError } = await supabaseAdmin
            .from('job_readiness_sessions')
            .select('score')
            .eq('status', 'completed');

        let avgReadiness = 0;
        if (assessments && assessments.length > 0) {
            const sum = assessments.reduce((acc, curr) => acc + (curr.score || 0), 0);
            avgReadiness = Math.round(sum / assessments.length);
        }

        return res.status(200).json({
            success: true,
            data: {
                userGrowthData,
                skillData,
                avgReadiness,
                totalAssessments: assessments?.length || 0
            }
        });
    } catch (error) {
        console.error('Error fetching analytics:', error);
        return errorResponse(res, 'Failed to fetch analytics', 500);
    }
};

/**
 * Get users list
 */
const getUsers = async (req, res) => {
    try {
        const { data: users, error } = await supabaseAdmin
            .from('user_profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        return successResponse(res, users);
    } catch (error) {
        console.error('Error fetching users:', error);
        return errorResponse(res, 'Failed to fetch users', 500);
    }
};

/**
 * Placement Officers Management
 */
const getPlacementOfficers = async (req, res) => {
    try {
        const { data: officers, error } = await supabaseAdmin
            .from('placement_officers')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            // Handle table not existing gracefully
            if (error.code === 'PGRST116' || error.message.includes('relation "placement_officers" does not exist')) {
                return successResponse(res, []);
            }
            throw error;
        }

        return successResponse(res, officers);
    } catch (error) {
        console.error('Error fetching placement officers:', error);
        return errorResponse(res, 'Failed to fetch placement officers', 500);
    }
};

const addPlacementOfficer = async (req, res) => {
    try {
        const { name, email, college, department } = req.body;

        // Check if college already has a placement officer (one officer per college rule)
        const { data: existingOfficer } = await supabaseAdmin
            .from('placement_officers')
            .select('college_name, email')
            .eq('college_name', college)
            .single();

        if (existingOfficer) {
            return errorResponse(res, `${college} already has a placement officer (${existingOfficer.email}). Each college can only have one officer.`, 400);
        }

        // Use a random password
        const password = Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-2).toUpperCase();

        // 1. Create user in Supabase Auth
        const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { role: 'placement_officer', name }
        });

        if (authError) {
            if (authError.message.includes('already been registered')) {
                return errorResponse(res, `Email ${email} is already registered. Please use a different email address.`, 400);
            }
            throw authError;
        }

        // 2. Add to placement_officers table
        const { data: officer, error: officerError } = await supabaseAdmin
            .from('placement_officers')
            .insert({
                auth_user_id: authUser.user.id,
                full_name: name,
                email,
                college_name: college,
                department,
                created_at: new Date().toISOString()
            })
            .select()
            .single();

        if (officerError) throw officerError;

        // 3. Send credentials email to placement officer
        try {
            await sendEmail(email, 'placementOfficerCredentials', {
                name,
                email,
                password,
                college
            });
            console.log(`✅ Welcome email sent to placement officer: ${email}`);
        } catch (emailError) {
            console.error('Error sending welcome email to placement officer:', emailError);
            // Don't fail the request if email fails, just log it
        }

        emitAdminEvent('placement-officer-added', {
            officerId: officer.id,
            college: officer.college_name
        });

        return successResponse(res, {
            officer,
            credentials: { email, password }
        }, 'Placement officer added successfully and credentials sent via email');
    } catch (error) {
        console.error('Error adding placement officer:', error);
        return errorResponse(res, error.message || 'Failed to add placement officer', 500);
    }
};

const deletePlacementOfficer = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Get the auth_user_id first
        const { data: officer, error: fetchError } = await supabaseAdmin
            .from('placement_officers')
            .select('auth_user_id')
            .eq('id', id)
            .single();

        if (fetchError) throw fetchError;

        // 2. Delete from placement_officers table
        const { error: officerError } = await supabaseAdmin
            .from('placement_officers')
            .delete()
            .eq('id', id);

        if (officerError) throw officerError;

        // 3. Delete from Supabase Auth using auth_user_id
        const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(officer.auth_user_id);

        // Even if auth delete fails (maybe user was already deleted), we consider it a success if the record is gone
        if (authError) {
            console.warn("Auth user deletion warning:", authError.message);
        }

        emitAdminEvent('placement-officer-deleted', { officerId: id });

        return successResponse(res, null, 'Placement officer deleted successfully');
    } catch (error) {
        console.error('Error deleting placement officer:', error);
        return errorResponse(res, 'Failed to delete placement officer', 500);
    }
};

/**
 * Competition Monitoring
 */
const getCompetitionParticipants = async (req, res) => {
    try {
        const { compId } = req.params;

        // Get submissions which represent active participation
        const { data: submissions, error } = await supabaseAdmin
            .from('competition_submissions')
            .select(`
                *,
                user_profiles (
                    full_name,
                    email,
                    college_name
                )
            `)
            .eq('competition_id', compId);

        if (error) throw error;

        return successResponse(res, submissions);
    } catch (error) {
        console.error('Error fetching competition participants:', error);
        return errorResponse(res, 'Failed to fetch competition participants', 500);
    }
};

/**
 * Admin Login with default credentials
 */
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const validEmail = email === ADMIN_EMAIL;
        const validPassword = await bcrypt.compare(password, runtimeAdminPasswordHash);

        if (validEmail && validPassword) {
            // Generate a specialized admin token
            const token = jwt.sign(
                { userId: 'admin-platform', role: 'admin' },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            return res.status(200).json({
                success: true,
                token,
                user: {
                    email: ADMIN_EMAIL,
                    role: 'admin',
                    name: 'Super Admin'
                }
            });
        }

        return res.status(401).json({
            success: false,
            message: 'Invalid admin credentials'
        });
    } catch (error) {
        console.error('Admin login error:', error);
        return errorResponse(res, 'Login failed', 500);
    }
};

/**
 * Update user (Role/Status)
 */
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, status } = req.body;

        const updates = {};
        if (role) updates.role = role;
        if (status) updates.status = status;
        updates.updated_at = new Date().toISOString();

        const { data: user, error } = await supabaseAdmin
            .from('user_profiles')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;

        // Note: In a production app, if role is 'admin', you might also want to update metadata in auth.users
        if (role) {
            await supabaseAdmin.auth.admin.updateUserById(id, {
                user_metadata: { role }
            });
        }

        emitAdminEvent('user-updated', { userId: id, updates });

        return successResponse(res, user, 'User updated successfully');
    } catch (error) {
        console.error('Error updating user:', error);
        return errorResponse(res, 'Failed to update user', 500);
    }
};

/**
 * Delete User Account (Admin)
 * Deletes from auth.users which cascades to user_profiles and related tables
 */
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // Delete from Auth - this will CASCADE to user_profiles automatically
        const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id);
        
        if (authError) {
            if (authError.status === 404) {
                return errorResponse(res, 'User not found', 404);
            }
            throw authError;
        }

        // CASCADE will automatically delete from:
        // - user_profiles
        // - user_selected_roles
        // - user_assessments
        // - user_skills
        // - job_readiness_scores
        // - and all other tables with ON DELETE CASCADE

        emitAdminEvent('user-deleted', { userId: id });

        return successResponse(res, null, 'User account deleted successfully');
    } catch (error) {
        console.error('Error deleting user:', error);
        return errorResponse(res, 'Failed to delete user', 500);
    }
};

/**
 * Reset Placement Officer Password
 */
const resetPlacementOfficerPassword = async (req, res) => {
    try {
        const { id } = req.params;

        // Generate new random password
        const newPassword = Math.random().toString(36).slice(-10) + Math.random().toString(36).slice(-2).toUpperCase();

        // Get officer details from database (including auth_user_id)
        const { data: officer, error: officerError } = await supabaseAdmin
            .from('placement_officers')
            .select('auth_user_id, email, full_name, college_name')
            .eq('id', id)
            .single();

        if (officerError) throw officerError;

        // Update password in Supabase Auth using auth_user_id
        const { data: authUser, error: authError } = await supabaseAdmin.auth.admin.updateUserById(
            officer.auth_user_id,
            { password: newPassword }
        );

        if (authError) throw authError;

        // Send password reset email
        try {
            await sendEmail(officer.email, 'placementOfficerPasswordReset', {
                name: officer.full_name,
                email: officer.email,
                password: newPassword,
                college: officer.college_name
            });
            console.log(`✅ Password reset email sent to placement officer: ${officer.email}`);
        } catch (emailError) {
            console.error('Error sending password reset email:', emailError);
            // Don't fail the request if email fails
        }

        emitAdminEvent('placement-officer-password-reset', { officerId: id });

        return successResponse(res, {
            credentials: {
                email: officer.email,
                password: newPassword
            }
        }, 'Password reset successfully and sent via email');
    } catch (error) {
        console.error('Error resetting password:', error);
        return errorResponse(res, error.message || 'Failed to reset password', 500);
    }
};

/**
 * Change platform admin password
 */
const changeAdminPassword = async (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return errorResponse(res, 'All password fields are required', 400);
        }

        if (newPassword.length < 8) {
            return errorResponse(res, 'New password must be at least 8 characters', 400);
        }

        if (newPassword !== confirmPassword) {
            return errorResponse(res, 'New password and confirmation do not match', 400);
        }

        const currentMatches = await bcrypt.compare(currentPassword, runtimeAdminPasswordHash);
        if (!currentMatches) {
            return errorResponse(res, 'Current password is incorrect', 401);
        }

        runtimeAdminPasswordHash = await bcrypt.hash(newPassword, 10);

        emitAdminEvent('admin-password-changed', {
            by: req.user?.id || 'admin-platform'
        });

        return successResponse(res, null, 'Admin password updated successfully');
    } catch (error) {
        console.error('Error changing admin password:', error);
        return errorResponse(res, 'Failed to change admin password', 500);
    }
};

/**
 * Server-sent event stream for admin realtime updates
 */
const subscribeAdminEvents = async (req, res) => {
    try {
        const token = req.query?.token;
        if (!token) {
            return res.status(401).json({ success: false, message: 'Token required' });
        }

        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            return res.status(401).json({ success: false, message: 'Invalid token' });
        }

        if (decoded.role !== 'admin' && decoded.userId !== 'admin-platform') {
            return res.status(403).json({ success: false, message: 'Admin access required' });
        }

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');

        if (typeof res.flushHeaders === 'function') {
            res.flushHeaders();
        }

        res.write(`event: connected\n`);
        res.write(`data: ${JSON.stringify({ at: new Date().toISOString() })}\n\n`);

        const unsubscribe = subscribeEvents((event) => {
            res.write(`event: admin-event\n`);
            res.write(`data: ${JSON.stringify(event)}\n\n`);
        });

        const heartbeat = setInterval(() => {
            res.write(`event: ping\n`);
            res.write(`data: ${JSON.stringify({ at: new Date().toISOString() })}\n\n`);
        }, 25000);

        req.on('close', () => {
            clearInterval(heartbeat);
            unsubscribe();
            res.end();
        });
    } catch (error) {
        console.error('Admin events stream error:', error);
        return res.status(500).json({ success: false, message: 'Failed to open event stream' });
    }
};

module.exports = {
    getDashboardStats,
    getAnalytics,
    getUsers,
    updateUser,
    deleteUser,
    getPlacementOfficers,
    addPlacementOfficer,
    deletePlacementOfficer,
    resetPlacementOfficerPassword,
    getCompetitionParticipants,
    adminLogin,
    changeAdminPassword,
    subscribeAdminEvents
};
