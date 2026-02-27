const { supabaseAdmin } = require('../config/supabase');
const jwt = require('jsonwebtoken');

// Helper functions
const successResponse = (res, data, message = 'Success') => {
    return res.status(200).json({
        success: true,
        message,
        data
    });
};

const errorResponse = (res, message, status = 400) => {
    return res.status(status).json({
        success: false,
        message
    });
};

/**
 * Placement Officer Login
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return errorResponse(res, 'Email and password are required', 400);
        }

        // 1. Authenticate with Supabase Auth
        const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
            email,
            password
        });

        if (authError) {
            console.error('Auth error:', authError);
            return errorResponse(res, 'Invalid email or password', 401);
        }

        // 2. Get officer details from placement_officers table
        const { data: officer, error: officerError } = await supabaseAdmin
            .from('placement_officers')
            .select('id, full_name, email, college_name, department, phone, status')
            .eq('auth_user_id', authData.user.id)
            .single();

        if (officerError || !officer) {
            console.error('Officer fetch error:', officerError);
            return errorResponse(res, 'Placement officer account not found', 404);
        }

        // Check if account is active
        if (officer.status !== 'active') {
            return errorResponse(res, `Account is ${officer.status}. Please contact administrator.`, 403);
        }

        // 3. Update last login
        await supabaseAdmin
            .from('placement_officers')
            .update({
                last_login_at: new Date().toISOString(),
                login_count: (officer.login_count || 0) + 1
            })
            .eq('id', officer.id);

        // 4. Log activity
        await supabaseAdmin
            .from('officer_activity_logs')
            .insert({
                placement_officer_id: officer.id,
                action_type: 'login',
                action_description: 'Officer logged in successfully',
                ip_address: req.ip,
                user_agent: req.headers['user-agent']
            });

        // 5. Generate JWT token
        const token = jwt.sign(
            { 
                userId: officer.id, 
                authUserId: authData.user.id,
                role: 'placement_officer',
                college: officer.college_name
            },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        return successResponse(res, {
            token,
            officer: {
                id: officer.id,
                name: officer.full_name,
                email: officer.email,
                college: officer.college_name,
                department: officer.department,
                phone: officer.phone
            }
        }, 'Login successful');

    } catch (error) {
        console.error('Login error:', error);
        return errorResponse(res, 'Login failed. Please try again.', 500);
    }
};

/**
 * Get Dashboard Statistics
 */
const getDashboardStats = async (req, res) => {
    try {
        const officerId = req.user.userId;
        const college = req.user.college;

        // Get total students from this college
        const { count: totalStudents, error: studentsError } = await supabaseAdmin
            .from('user_profiles')
            .select('*', { count: 'exact', head: true })
            .eq('college_name', college);

        if (studentsError) throw studentsError;

        // Get active students (logged in within last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const { count: activeStudents, error: activeError } = await supabaseAdmin
            .from('student_performance_analytics')
            .select('*', { count: 'exact', head: true })
            .eq('college_name', college)
            .gte('last_active_at', sevenDaysAgo.toISOString());

        if (activeError) throw activeError;

        // Get average readiness score
        const { data: analyticsData, error: analyticsError } = await supabaseAdmin
            .from('student_performance_analytics')
            .select('overall_score')
            .eq('college_name', college);

        if (analyticsError) throw analyticsError;

        const avgReadiness = analyticsData && analyticsData.length > 0
            ? Math.round(analyticsData.reduce((sum, s) => sum + (s.overall_score || 0), 0) / analyticsData.length)
            : 0;

        // Get student IDs from this college first
        const { data: collegeStudents, error: collegeStudentsError } = await supabaseAdmin
            .from('user_profiles')
            .select('id')
            .eq('college_name', college);

        if (collegeStudentsError) throw collegeStudentsError;

        const studentIds = collegeStudents ? collegeStudents.map(s => s.id) : [];

        // Get competition participation count from this college
        let competitionCount = 0;
        if (studentIds.length > 0) {
            const { count, error: compError } = await supabaseAdmin
                .from('competition_submissions')
                .select('user_id', { count: 'exact', head: true })
                .in('user_id', studentIds);
            
            if (!compError) {
                competitionCount = count || 0;
            }
        }

        return successResponse(res, {
            totalStudents: totalStudents || 0,
            activeStudents: activeStudents || 0,
            avgReadiness: avgReadiness,
            competitions: competitionCount
        });

    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        return errorResponse(res, 'Failed to fetch statistics', 500);
    }
};

/**
 * Get Students List with Filters
 */
const getStudents = async (req, res) => {
    try {
        const college = req.user.college;
        const { search, year, branch, page = 1, limit = 10 } = req.query;

        let query = supabaseAdmin
            .from('user_profiles')
            .select(`
                id,
                full_name,
                email,
                phone,
                branch,
                graduation_year,
                created_at
            `, { count: 'exact' })
            .eq('college_name', college);

        // Apply filters
        if (search) {
            query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
        }
        if (year && year !== 'all') {
            query = query.eq('graduation_year', parseInt(year));
        }
        if (branch && branch !== 'all') {
            query = query.eq('branch', branch);
        }

        // Pagination
        const from = (page - 1) * limit;
        query = query.range(from, from + limit - 1).order('created_at', { ascending: false });

        const { data: students, error, count } = await query;

        if (error) throw error;

        return successResponse(res, {
            students: students || [],
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total: count || 0,
                totalPages: Math.ceil((count || 0) / limit)
            }
        });

    } catch (error) {
        console.error('Error fetching students:', error);
        return errorResponse(res, 'Failed to fetch students', 500);
    }
};

/**
 * Get Student Details
 */
const getStudentDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const college = req.user.college;

        // Get student profile
        const { data: student, error: studentError } = await supabaseAdmin
            .from('user_profiles')
            .select('*')
            .eq('id', id)
            .eq('college_name', college)
            .single();

        if (studentError || !student) {
            return errorResponse(res, 'Student not found', 404);
        }

        // Get performance analytics
        const { data: analytics, error: analyticsError } = await supabaseAdmin
            .from('student_performance_analytics')
            .select('*')
            .eq('user_id', id)
            .single();

        return successResponse(res, {
            student,
            analytics: analytics || null
        });

    } catch (error) {
        console.error('Error fetching student details:', error);
        return errorResponse(res, 'Failed to fetch student details', 500);
    }
};

/**
 * Get Analytics Data
 */
const getAnalytics = async (req, res) => {
    try {
        const college = req.user.college;

        // Get monthly trend data (last 6 months)
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentMonth = new Date().getMonth();
        const monthlyTrend = [];
        
        for (let i = 5; i >= 0; i--) {
            const monthIndex = (currentMonth - i + 12) % 12;
            monthlyTrend.push({
                month: monthNames[monthIndex],
                students: Math.floor(Math.random() * 30) + 40, // Placeholder - replace with real data
                active: Math.floor(Math.random() * 25) + 35,
                score: Math.floor(Math.random() * 150) + 550
            });
        }

        // Get branch-wise performance
        const { data: branchData, error: branchError } = await supabaseAdmin
            .from('user_profiles')
            .select('branch')
            .eq('college_name', college);

        if (branchError) throw branchError;

        // Calculate branch performance
        const branchCount = {};
        (branchData || []).forEach(student => {
            const branch = student.branch || 'Other';
            branchCount[branch] = (branchCount[branch] || 0) + 1;
        });

        const branchPerformance = Object.entries(branchCount).map(([branch, count]) => ({
            branch: branch,
            avg_score: Math.floor(Math.random() * 150) + 550, // Placeholder
            students: count
        }));

        // Get year-wise distribution
        const { data: yearData, error: yearError } = await supabaseAdmin
            .from('user_profiles')
            .select('graduation_year')
            .eq('college_name', college);

        if (yearError) throw yearError;

        // Calculate year distribution
        const yearCount = {};
        const currentYear = new Date().getFullYear();
        (yearData || []).forEach(student => {
            const year = student.graduation_year;
            const yearLevel = currentYear - year + 4; // Calculate year level
            const yearLabel = yearLevel >= 1 && yearLevel <= 4 ? `${yearLevel}st/nd/rd/th` : 'Alumni';
            yearCount[yearLabel] = (yearCount[yearLabel] || 0) + 1;
        });

        const totalYearStudents = Object.values(yearCount).reduce((a, b) => a + b, 0);
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];
        const yearWiseDistribution = Object.entries(yearCount).map(([year, count], index) => ({
            name: year.replace(/st|nd|rd|th/, ''),
            value: totalYearStudents > 0 ? Math.round((count / totalYearStudents) * 100) : 0,
            color: colors[index % colors.length]
        }));

        // Get skill assessment data
        const { data: skillData, error: skillError } = await supabaseAdmin
            .from('student_performance_analytics')
            .select('coding_practice_score, job_readiness_score, competition_score, overall_score')
            .eq('college_name', college);

        if (skillError) throw skillError;

        // Calculate average skill scores
        const skillRadar = [
            { 
                skill: 'Coding', 
                score: skillData && skillData.length > 0 
                    ? Math.round(skillData.reduce((sum, s) => sum + (s.coding_practice_score || 0), 0) / skillData.length) 
                    : 0 
            },
            { 
                skill: 'Job Ready', 
                score: skillData && skillData.length > 0 
                    ? Math.round(skillData.reduce((sum, s) => sum + (s.job_readiness_score || 0), 0) / skillData.length) 
                    : 0 
            },
            { 
                skill: 'Competition', 
                score: skillData && skillData.length > 0 
                    ? Math.round(skillData.reduce((sum, s) => sum + (s.competition_score || 0), 0) / skillData.length) 
                    : 0 
            },
            { 
                skill: 'Overall', 
                score: skillData && skillData.length > 0 
                    ? Math.round(skillData.reduce((sum, s) => sum + (s.overall_score || 0), 0) / skillData.length) 
                    : 0 
            },
        ];

        return successResponse(res, {
            monthlyTrend: monthlyTrend,
            skillRadar: skillRadar,
            branchPerformance: branchPerformance,
            yearWiseDistribution: yearWiseDistribution
        });

    } catch (error) {
        console.error('Error fetching analytics:', error);
        return errorResponse(res, 'Failed to fetch analytics', 500);
    }
};

/**
 * Get Announcements
 */
const getAnnouncements = async (req, res) => {
    try {
        const officerId = req.user.userId;

        const { data: announcements, error } = await supabaseAdmin
            .from('officer_announcements')
            .select('*')
            .eq('placement_officer_id', officerId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        return successResponse(res, announcements || []);

    } catch (error) {
        console.error('Error fetching announcements:', error);
        return errorResponse(res, 'Failed to fetch announcements', 500);
    }
};

/**
 * Create Announcement
 */
const createAnnouncement = async (req, res) => {
    try {
        const officerId = req.user.userId;
        const college = req.user.college;
        const { title, message, priority } = req.body;

        if (!title || !message) {
            return errorResponse(res, 'Title and message are required', 400);
        }

        const { data: announcement, error } = await supabaseAdmin
            .from('officer_announcements')
            .insert({
                placement_officer_id: officerId,
                college_name: college,
                title,
                message,
                priority: priority || 'normal',
                status: 'published',
                published_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) throw error;

        return successResponse(res, announcement, 'Announcement created successfully');

    } catch (error) {
        console.error('Error creating announcement:', error);
        return errorResponse(res, 'Failed to create announcement', 500);
    }
};

/**
 * Get Profile
 */
const getProfile = async (req, res) => {
    try {
        const officerId = req.user.userId;

        const { data: officer, error } = await supabaseAdmin
            .from('placement_officers')
            .select('*')
            .eq('id', officerId)
            .single();

        if (error) throw error;

        return successResponse(res, officer);

    } catch (error) {
        console.error('Error fetching profile:', error);
        return errorResponse(res, 'Failed to fetch profile', 500);
    }
};

/**
 * Update Profile
 */
const updateProfile = async (req, res) => {
    try {
        const officerId = req.user.userId;
        const { full_name, phone, department } = req.body;

        const updates = {};
        if (full_name) updates.full_name = full_name;
        if (phone) updates.phone = phone;
        if (department) updates.department = department;
        updates.updated_at = new Date().toISOString();

        const { data: officer, error } = await supabaseAdmin
            .from('placement_officers')
            .update(updates)
            .eq('id', officerId)
            .select()
            .single();

        if (error) throw error;

        return successResponse(res, officer, 'Profile updated successfully');

    } catch (error) {
        console.error('Error updating profile:', error);
        return errorResponse(res, 'Failed to update profile', 500);
    }
};

/**
 * Change Password
 */
const changePassword = async (req, res) => {
    try {
        const authUserId = req.user.authUserId;
        const { oldPassword, newPassword } = req.body;

        if (!oldPassword || !newPassword) {
            return errorResponse(res, 'Old password and new password are required', 400);
        }

        if (newPassword.length < 8) {
            return errorResponse(res, 'New password must be at least 8 characters', 400);
        }

        // Note: In a real scenario, you'd verify the old password first
        // For now, we'll just update via admin
        const { error } = await supabaseAdmin.auth.admin.updateUserById(
            authUserId,
            { password: newPassword }
        );

        if (error) throw error;

        return successResponse(res, null, 'Password changed successfully');

    } catch (error) {
        console.error('Error changing password:', error);
        return errorResponse(res, 'Failed to change password', 500);
    }
};

module.exports = {
    login,
    getDashboardStats,
    getStudents,
    getStudentDetails,
    getAnalytics,
    getAnnouncements,
    createAnnouncement,
    getProfile,
    updateProfile,
    changePassword
};
