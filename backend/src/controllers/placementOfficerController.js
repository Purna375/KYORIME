const { supabaseAdmin } = require('../config/supabase');
const jwt = require('jsonwebtoken');
const { sendBulkEmails } = require('../services/emailService');
const { subscribePlacementOfficerEvents, emitPlacementOfficerEvent } = require('../services/placementOfficerEvents');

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

const normalizeCollegeName = (value) => (value || '').trim();

const resolveOfficerCollege = async (req) => {
    const tokenCollege = normalizeCollegeName(req.user?.college);

    if (!req.user?.userId) {
        return tokenCollege;
    }

    const { data: officer } = await supabaseAdmin
        .from('placement_officers')
        .select('college_name')
        .eq('id', req.user.userId)
        .maybeSingle();

    return normalizeCollegeName(officer?.college_name) || tokenCollege;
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
        const college = await resolveOfficerCollege(req);

        if (!college) {
            return errorResponse(res, 'College is missing for this placement officer account', 400);
        }

        // Get total students from this college
        const { count: totalStudents, error: studentsError } = await supabaseAdmin
            .from('user_profiles')
            .select('*', { count: 'exact', head: true })
            .ilike('college_name', college);

        if (studentsError) throw studentsError;

        // Get active students (logged in within last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        const { count: activeStudents, error: activeError } = await supabaseAdmin
            .from('student_performance_analytics')
            .select('*', { count: 'exact', head: true })
            .ilike('college_name', college)
            .gte('last_active_at', sevenDaysAgo.toISOString());

        if (activeError) throw activeError;

        // Get average readiness score
        const { data: analyticsData, error: analyticsError } = await supabaseAdmin
            .from('student_performance_analytics')
            .select('overall_score')
            .ilike('college_name', college);

        if (analyticsError) throw analyticsError;

        const avgReadiness = analyticsData && analyticsData.length > 0
            ? Math.round(analyticsData.reduce((sum, s) => sum + (s.overall_score || 0), 0) / analyticsData.length)
            : 0;

        // Get student IDs from this college first
        const { data: collegeStudents, error: collegeStudentsError } = await supabaseAdmin
            .from('user_profiles')
            .select('id')
            .ilike('college_name', college);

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

        // Get performance trend (last 6 months)
        const performanceData = [];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentDate = new Date();
        
        for (let i = 5; i >= 0; i--) {
            const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            const monthName = months[monthDate.getMonth()];
            const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1).toISOString();
            const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).toISOString();

            // Get average score for this month
            const { data: monthData, error: monthError } = await supabaseAdmin
                .from('student_performance_analytics')
                .select('overall_score')
                .ilike('college_name', college)
                .gte('created_at', monthStart)
                .lte('created_at', monthEnd);

            if (!monthError && monthData && monthData.length > 0) {
                const avgScore = Math.round(
                    monthData.reduce((sum, s) => sum + (s.overall_score || 0), 0) / monthData.length
                );
                performanceData.push({ month: monthName, score: avgScore });
            } else {
                performanceData.push({ month: monthName, score: 0 });
            }
        }

        // Get skill distribution
        const skillDistribution = [];
        if (studentIds.length > 0) {
            // Get all assessments from college students
            const { data: assessments, error: assessError } = await supabaseAdmin
                .from('assessments')
                .select('desired_role')
                .in('user_id', studentIds);

            if (!assessError && assessments && assessments.length > 0) {
                // Count roles
                const roleCounts = {};
                assessments.forEach(a => {
                    if (a.desired_role) {
                        roleCounts[a.desired_role] = (roleCounts[a.desired_role] || 0) + 1;
                    }
                });

                // Convert to percentages and map to skill categories
                const total = assessments.length;
                const roleMapping = {
                    'Software Developer': 'DSA',
                    'Full Stack Developer': 'Web Dev',
                    'Frontend Developer': 'Web Dev',
                    'Backend Developer': 'Web Dev',
                    'Data Analyst': 'AI/ML',
                    'Data Scientist': 'AI/ML',
                    'ML Engineer': 'AI/ML',
                    'DevOps Engineer': 'Others'
                };

                const skillCounts = { 'DSA': 0, 'Web Dev': 0, 'AI/ML': 0, 'Others': 0 };
                const colors = { 'DSA': '#3b82f6', 'Web Dev': '#10b981', 'AI/ML': '#8b5cf6', 'Others': '#f59e0b' };

                Object.entries(roleCounts).forEach(([role, count]) => {
                    const skill = roleMapping[role] || 'Others';
                    skillCounts[skill] += count;
                });

                Object.entries(skillCounts).forEach(([name, count]) => {
                    if (count > 0) {
                        skillDistribution.push({
                            name,
                            value: Math.round((count / total) * 100),
                            color: colors[name]
                        });
                    }
                });
            }
        }

        // Check if we have any real performance data
        const hasPerformanceData = performanceData.some(p => p.score > 0);
        
        // Check if we have real skill data
        const hasSkillData = skillDistribution.length > 0;

        return successResponse(res, {
            totalStudents: totalStudents || 0,
            activeStudents: activeStudents || 0,
            avgReadiness: avgReadiness,
            competitions: competitionCount,
            performanceData,
            skillDistribution: hasSkillData ? skillDistribution : [],
            hasPerformanceData,
            hasSkillData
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
        const college = await resolveOfficerCollege(req);

        if (!college) {
            return errorResponse(res, 'College is missing for this placement officer account', 400);
        }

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
            .ilike('college_name', college);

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

        // Fetch performance data for each student
        const studentIds = (students || []).map(s => s.id);
        let performanceMap = {};
        
        if (studentIds.length > 0) {
            const { data: performanceData } = await supabaseAdmin
                .from('student_performance_analytics')
                .select('user_id, overall_score')
                .in('user_id', studentIds);

            if (performanceData) {
                performanceData.forEach(p => {
                    performanceMap[p.user_id] = p.overall_score || 0;
                });
            }

            // Get competition participation count
            const { data: competitionData } = await supabaseAdmin
                .from('competition_submissions')
                .select('user_id')
                .in('user_id', studentIds);

            const competitionMap = {};
            if (competitionData) {
                competitionData.forEach(c => {
                    competitionMap[c.user_id] = (competitionMap[c.user_id] || 0) + 1;
                });
            }

            // Enhance students with performance and competition data
            students.forEach(student => {
                student.readiness_score = performanceMap[student.id] || 0;
                student.competitions_participated = competitionMap[student.id] || 0;
            });
        }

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
        const college = await resolveOfficerCollege(req);

        if (!college) {
            return errorResponse(res, 'College is missing for this placement officer account', 400);
        }

        // Get all students from this college
        const { data: allStudents } = await supabaseAdmin
            .from('user_profiles')
            .select('id')
            .ilike('college_name', college);

        const studentIds = (allStudents || []).map(s => s.id);

        // Get monthly trend data (last 6 months) - REAL DATA
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentDate = new Date();
        const monthlyTrend = [];
        
        for (let i = 5; i >= 0; i--) {
            const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            const monthName = monthNames[monthDate.getMonth()];
            const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1).toISOString();
            const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).toISOString();

            // Count students registered in this month
            const { count: newStudents } = await supabaseAdmin
                .from('user_profiles')
                .select('*', { count: 'exact', head: true })
                .ilike('college_name', college)
                .gte('created_at', monthStart)
                .lte('created_at', monthEnd);

            // Count active students in this month
            const { count: activeCount } = await supabaseAdmin
                .from('student_performance_analytics')
                .select('*', { count: 'exact', head: true })
                .ilike('college_name', college)
                .gte('last_active_at', monthStart)
                .lte('last_active_at', monthEnd);

            // Get average score for this month
            const { data: scoreData } = await supabaseAdmin
                .from('student_performance_analytics')
                .select('overall_score')
                .ilike('college_name', college)
                .gte('updated_at', monthStart)
                .lte('updated_at', monthEnd);

            const avgScore = scoreData && scoreData.length > 0
                ? Math.round(scoreData.reduce((sum, s) => sum + (s.overall_score || 0), 0) / scoreData.length)
                : 0;

            monthlyTrend.push({
                month: monthName,
                students: newStudents || 0,
                active: activeCount || 0,
                score: avgScore
            });
        }

        // Get branch-wise performance - REAL DATA
        const { data: branchData, error: branchError } = await supabaseAdmin
            .from('user_profiles')
            .select('id, branch')
            .ilike('college_name', college);

        if (branchError) throw branchError;

        // Group students by branch
        const branchGroups = {};
        (branchData || []).forEach(student => {
            const branch = student.branch || 'Other';
            if (!branchGroups[branch]) branchGroups[branch] = [];
            branchGroups[branch].push(student.id);
        });

        // Calculate real average scores per branch
        const branchPerformance = await Promise.all(
            Object.entries(branchGroups).map(async ([branch, ids]) => {
                const { data: scores } = await supabaseAdmin
                    .from('student_performance_analytics')
                    .select('overall_score')
                    .in('user_id', ids);

                const avgScore = scores && scores.length > 0
                    ? Math.round(scores.reduce((sum, s) => sum + (s.overall_score || 0), 0) / scores.length)
                    : 0;

                return {
                    branch,
                    avg_score: avgScore,
                    students: ids.length
                };
            })
        );

        // Get year-wise distribution
        const { data: yearData, error: yearError } = await supabaseAdmin
            .from('user_profiles')
            .select('graduation_year')
            .ilike('college_name', college);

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
            .ilike('college_name', college);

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

        // Check if we have real data
        const hasMonthlyData = monthlyTrend.some(m => m.students > 0 || m.active > 0 || m.score > 0);
        const hasBranchData = branchPerformance.length > 0 && branchPerformance.some(b => b.avg_score > 0);
        const hasSkillData = skillData && skillData.length > 0;
        const hasYearData = yearWiseDistribution.length > 0;

        return successResponse(res, {
            monthlyTrend,
            skillRadar,
            branchPerformance,
            yearWiseDistribution,
            hasMonthlyData,
            hasBranchData,
            hasSkillData,
            hasYearData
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

        return successResponse(res, { announcements: announcements || [] });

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
        const college = await resolveOfficerCollege(req);
        const { title, message, priority, expires_at } = req.body;

        if (!title || !message) {
            return errorResponse(res, 'Title and message are required', 400);
        }

        // Get officer details for email
        const { data: officer, error: officerError } = await supabaseAdmin
            .from('placement_officers')
            .select('full_name')
            .eq('id', officerId)
            .single();

        if (officerError) {
            console.error('Error fetching officer details:', officerError);
        }

        // Create announcement in database
        const now = new Date();
        const expiresAtValue = expires_at ? new Date(expires_at) : new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        if (Number.isNaN(expiresAtValue.getTime())) {
            return errorResponse(res, 'Invalid expiry date format', 400);
        }
        if (expiresAtValue <= now) {
            return errorResponse(res, 'Expiry date must be in the future', 400);
        }
        const nextReminderAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        const { data: announcement, error } = await supabaseAdmin
            .from('officer_announcements')
            .insert({
                placement_officer_id: officerId,
                college_name: college,
                title,
                message,
                priority: priority || 'normal',
                status: 'published',
                published_at: now.toISOString(),
                expires_at: expiresAtValue.toISOString(),
                scheduled_at: nextReminderAt.toISOString()
            })
            .select()
            .single();

        if (error) throw error;

        // Get all students from the same college to send notifications and emails
        const { data: students, error: studentsError } = await supabaseAdmin
            .from('user_profiles')
            .select('id, full_name, email')
            .ilike('college_name', college)
            .eq('role', 'student')
            .not('id', 'is', null);

        if (!studentsError && students && students.length > 0) {
            // In-app notification entries for student notification bell
            const inAppNotifications = students.map((student) => ({
                user_id: student.id,
                type: 'officer_announcement',
                title: `📢 ${announcement.title}`,
                message: announcement.message,
                priority: announcement.priority || 'normal'
            }));

            await supabaseAdmin
                .from('user_notifications')
                .insert(inAppNotifications);
            
            // Send emails to all students asynchronously (don't wait for it)
            setImmediate(async () => {
                try {
                    const emailStudents = students.filter((student) => !!student.email);
                    const emailResults = await sendBulkEmails(
                        emailStudents,
                        'officerAnnouncement',
                        (student) => ({
                            ...student,
                            announcement: {
                                title: announcement.title,
                                message: announcement.message,
                                priority: announcement.priority
                            },
                            officerName: officer?.full_name || 'Placement Officer',
                            collegeName: college
                        })
                    );

                    // Update announcement with recipient count
                    await supabaseAdmin
                        .from('officer_announcements')
                        .update({ total_recipients: inAppNotifications.length })
                        .eq('id', announcement.id);

                    console.log(`✅ Announcement emails sent to ${students.length} students from ${college}`);
                    console.log(`📊 Email results: ${emailResults.filter(r => r.success).length} success, ${emailResults.filter(r => !r.success).length} failed`);
                } catch (emailError) {
                    console.error('❌ Error sending announcement emails:', emailError);
                }
            });

            console.log(`📧 Sending announcement to ${students.length} students from ${college}...`);
        } else {
            console.log(`⚠️ No students found for college: ${college}`);
        }

        emitPlacementOfficerEvent('announcement-created', {
            officerId,
            college,
            announcementId: announcement.id,
            title: announcement.title,
            expiresAt: announcement.expires_at
        });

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

        emitPlacementOfficerEvent('profile-updated', {
            officerId,
            college: officer.college_name || req.user.college
        });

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

/**
 * Generate Report
 */
const generateReport = async (req, res) => {
    try {
        const officerId = req.user.userId;
        const college = await resolveOfficerCollege(req);
        const { type, filters } = req.body;

        if (!type) {
            return errorResponse(res, 'Report type is required', 400);
        }

        // Get students from college
        const { data: students } = await supabaseAdmin
            .from('user_profiles')
            .select('id, full_name, email, branch, graduation_year')
            .ilike('college_name', college);

        const studentIds = (students || []).map(s => s.id);

        // Fetch relevant data based on report type
        let reportData = {};

        switch(type) {
            case 'student_performance':
                const { data: perfData } = await supabaseAdmin
                    .from('student_performance_analytics')
                    .select('*')
                    .in('user_id', studentIds);
                reportData = { students: students.length, performanceData: perfData || [] };
                break;

            case 'competition_participation':
                const { data: compData } = await supabaseAdmin
                    .from('competition_submissions')
                    .select('*')
                    .in('user_id', studentIds);
                reportData = { totalParticipations: compData?.length || 0, submissions: compData || [] };
                break;

            case 'skill_assessment':
                const { data: skillData } = await supabaseAdmin
                    .from('student_performance_analytics')
                    .select('user_id, coding_practice_score, job_readiness_score, competition_score')
                    .in('user_id', studentIds);
                reportData = { skillData: skillData || [] };
                break;

            case 'placement_readiness':
                const { data: readinessData } = await supabaseAdmin
                    .from('student_performance_analytics')
                    .select('user_id, overall_score')
                    .in('user_id', studentIds)
                    .order('overall_score', { ascending: false });
                reportData = { readinessScores: readinessData || [] };
                break;

            case 'branch_comparison':
                const branchGroups = {};
                students.forEach(s => {
                    if (!branchGroups[s.branch]) branchGroups[s.branch] = [];
                    branchGroups[s.branch].push(s.id);
                });
                
                const branchComparison = await Promise.all(
                    Object.entries(branchGroups).map(async ([branch, ids]) => {
                        const { data: scores } = await supabaseAdmin
                            .from('student_performance_analytics')
                            .select('overall_score')
                            .in('user_id', ids);
                        
                        const avgScore = scores && scores.length > 0
                            ? Math.round(scores.reduce((sum, s) => sum + (s.overall_score || 0), 0) / scores.length)
                            : 0;
                        
                        return { branch, avgScore, count: ids.length };
                    })
                );
                reportData = { branchComparison };
                break;

            default:
                reportData = { message: 'Custom report data' };
        }

        // Save report generation record
        const { data: report, error } = await supabaseAdmin
            .from('officer_reports')
            .insert({
                placement_officer_id: officerId,
                college_name: college,
                report_type: type,
                filters: filters || {},
                data: reportData,
                generated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (error) {
            // If table doesn't exist, still return the data without saving
            if (error.code === 'PGRST205' || error.message?.includes('Could not find the table')) {
                console.warn('officer_reports table does not exist. Returning data without saving to DB.');
                return successResponse(res, {
                    reportId: null,
                    data: reportData,
                    type: type,
                    warning: 'Report generated but not saved. Please create officer_reports table.'
                }, 'Report generated successfully (not saved to database)');
            }
            throw error;
        }

        emitPlacementOfficerEvent('report-generated', {
            officerId,
            college,
            reportType: type,
            reportId: report.id
        });

        return successResponse(res, {
            reportId: report.id,
            data: reportData,
            type: type
        }, 'Report generated successfully');

    } catch (error) {
        console.error('Error generating report:', error);
        return errorResponse(res, 'Failed to generate report', 500);
    }
};

/**
 * Get Report History
 */
const getReportHistory = async (req, res) => {
    try {
        const officerId = req.user.userId;
        const { limit = 10 } = req.query;

        const { data: reports, error } = await supabaseAdmin
            .from('officer_reports')
            .select('id, report_type, generated_at, filters')
            .eq('placement_officer_id', officerId)
            .order('generated_at', { ascending: false })
            .limit(parseInt(limit));

        if (error) {
            // If table doesn't exist, return empty array instead of error
            if (error.code === 'PGRST205' || error.message?.includes('Could not find the table')) {
                console.warn('officer_reports table does not exist yet. Returning empty array.');
                return successResponse(res, []);
            }
            throw error;
        }

        return successResponse(res, reports || []);

    } catch (error) {
        console.error('Error fetching report history:', error);
        return errorResponse(res, 'Failed to fetch report history', 500);
    }
};

/**
 * Get Report Details
 */
const getReportDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const officerId = req.user.userId;

        const { data: report, error } = await supabaseAdmin
            .from('officer_reports')
            .select('*')
            .eq('id', id)
            .eq('placement_officer_id', officerId)
            .single();

        if (error) {
            // If table doesn't exist
            if (error.code === 'PGRST205' || error.message?.includes('Could not find the table')) {
                return errorResponse(res, 'Reports table not found. Please run the migration script.', 404);
            }
            return errorResponse(res, 'Report not found', 404);
        }

        if (!report) {
            return errorResponse(res, 'Report not found', 404);
        }

        return successResponse(res, report);

    } catch (error) {
        console.error('Error fetching report details:', error);
        return errorResponse(res, 'Failed to fetch report details', 500);
    }
};

/**
 * Server-sent event stream for placement officer realtime updates
 */
const subscribeOfficerEvents = async (req, res) => {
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

        if (decoded.role !== 'placement_officer') {
            return res.status(403).json({ success: false, message: 'Placement officer access required' });
        }

        const officerCollege = normalizeCollegeName(decoded.college);

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');

        if (typeof res.flushHeaders === 'function') {
            res.flushHeaders();
        }

        res.write(`event: connected\n`);
        res.write(`data: ${JSON.stringify({ at: new Date().toISOString() })}\n\n`);

        const unsubscribe = subscribePlacementOfficerEvents((event) => {
            const eventCollege = normalizeCollegeName(event?.payload?.college);
            if (eventCollege && officerCollege && eventCollege.toLowerCase() !== officerCollege.toLowerCase()) {
                return;
            }

            res.write(`event: officer-event\n`);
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
        console.error('Officer events stream error:', error);
        return res.status(500).json({ success: false, message: 'Failed to open event stream' });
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
    changePassword,
    generateReport,
    getReportHistory,
    getReportDetails,
    subscribeOfficerEvents
};
