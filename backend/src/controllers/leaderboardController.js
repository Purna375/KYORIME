/**
 * Leaderboard Controller
 * Handles real-time leaderboard data based on Job Readiness Scores
 */

const { supabaseAdmin } = require('../config/supabase');

class LeaderboardController {
    /**
     * Get global student leaderboard
     * GET /api/leaderboard/students
     */
    async getStudents(req, res) {
        try {
            const { limit = 10 } = req.query;

            console.log('[Leaderboard] Fetching students leaderboard...');

            // Fetch users with their latest job readiness scores
            const { data: scores, error } = await supabaseAdmin
                .from('job_readiness_scores')
                .select('user_id, overall_score, role_id, calculated_at')
                .eq('is_current', true)
                .order('overall_score', { ascending: false })
                .limit(parseInt(limit));

            if (error) {
                console.error('[Leaderboard] Query error:', error);
                return res.status(500).json({
                    success: false,
                    error: 'Database query failed',
                    details: error.message
                });
            }

            console.log(`[Leaderboard] Found ${scores?.length || 0} scores`);

            // If no scores, return empty leaderboard
            if (!scores || scores.length === 0) {
                return res.json({
                    success: true,
                    leaderboard: [],
                    total: 0
                });
            }

            // Fetch user details from auth
            const { data: { users: authUsers }, error: authError } = await supabaseAdmin.auth.admin.listUsers();

            if (authError) {
                console.error('[Leaderboard] Auth error:', authError);
                // Continue without user details
            }

            // Also fetch from user_profiles if it exists
            const userIds = scores.map(s => s.user_id);
            const { data: userProfiles } = await supabaseAdmin
                .from('user_profiles')
                .select('id, full_name, college_name, branch')
                .in('id', userIds);

            // Create profile map
            const profileMap = new Map();
            if (userProfiles) {
                userProfiles.forEach(p => {
                    profileMap.set(p.id, {
                        fullName: p.full_name,
                        college: p.college_name,
                        branch: p.branch
                    });
                });
            }

            // Fetch role names
            const { data: roles } = await supabaseAdmin.from('job_roles').select('id, role_name');

            // Create lookup maps
            const userMap = new Map();
            if (authUsers) {
                console.log(`[Leaderboard] Processing ${authUsers.length} auth users`);
                authUsers.forEach(u => {
                    const metadata = u.user_metadata || {};
                    const rawMetadata = u.raw_user_meta_data || {};
                    const profile = profileMap.get(u.id);

                    // Try multiple possible field names, prioritize profile data
                    const firstName = metadata.firstName || metadata.first_name || rawMetadata.firstName || rawMetadata.first_name || '';
                    const lastName = metadata.lastName || metadata.last_name || rawMetadata.lastName || rawMetadata.last_name || '';
                    const fullName = profile?.fullName || `${firstName} ${lastName}`.trim();
                    const university = profile?.college || metadata.university || metadata.college || metadata.collegeName ||
                        rawMetadata.university || rawMetadata.college || rawMetadata.collegeName || 'Unknown';
                    const department = profile?.branch || metadata.department || metadata.branch || rawMetadata.department || rawMetadata.branch || 'General';

                    userMap.set(u.id, {
                        firstName,
                        lastName,
                        fullName,
                        email: u.email || 'Anonymous',
                        university,
                        department
                    });
                });
                console.log(`[Leaderboard] Sample user data:`, Array.from(userMap.values())[0]);
            }

            const roleMap = new Map(roles?.map(r => [r.id, r.role_name]) || []);

            // Format the response
            const leaderboard = scores.map((score, index) => {
                const userData = userMap.get(score.user_id) || {
                    firstName: '',
                    lastName: '',
                    fullName: '',
                    email: 'Anonymous',
                    university: 'Unknown',
                    department: 'General'
                };

                const fullName = userData.fullName || `${userData.firstName} ${userData.lastName}`.trim() || userData.email;

                return {
                    rank: index + 1,
                    user_id: score.user_id,
                    name: fullName,
                    score: Math.round(score.overall_score),
                    university: userData.university,
                    department: userData.department,
                    role: roleMap.get(score.role_id) || 'Development',
                    avatar: userData.firstName ? userData.firstName[0].toUpperCase() : (fullName ? fullName[0].toUpperCase() : 'U'),
                    updated_at: score.calculated_at
                };
            });

            console.log(`[Leaderboard] Returning ${leaderboard.length} entries`);

            res.json({
                success: true,
                leaderboard,
                total: leaderboard.length
            });
        } catch (error) {
            console.error('[Leaderboard] Unexpected error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve leaderboard',
                details: error.message
            });
        }
    }

    /**
     * Get global colleges leaderboard
     * GET /api/leaderboard/colleges
     */
    async getColleges(req, res) {
        try {
            const { limit = 10 } = req.query;

            console.log('[Leaderboard] Fetching colleges leaderboard...');

            // Get all current scores with user profiles
            const { data: scores, error } = await supabaseAdmin
                .from('job_readiness_scores')
                .select('user_id, overall_score')
                .eq('is_current', true);

            if (error) {
                console.error('[Leaderboard] Query error:', error);
                return res.status(500).json({
                    success: false,
                    error: 'Database query failed',
                    details: error.message
                });
            }

            if (!scores || scores.length === 0) {
                return res.json({
                    success: true,
                    leaderboard: [],
                    total: 0
                });
            }

            // Fetch user profiles to get college names
            const userIds = scores.map(s => s.user_id);
            const { data: userProfiles } = await supabaseAdmin
                .from('user_profiles')
                .select('id, college_name')
                .in('id', userIds);

            // Create college map
            const collegeMap = new Map();

            scores.forEach(score => {
                const profile = userProfiles?.find(p => p.id === score.user_id);
                const collegeName = profile?.college_name || 'Unknown';

                if (!collegeMap.has(collegeName)) {
                    collegeMap.set(collegeName, {
                        scores: [],
                        studentCount: 0
                    });
                }

                const college = collegeMap.get(collegeName);
                college.scores.push(score.overall_score);
                college.studentCount++;
            });

            // Calculate averages and format
            const leaderboard = Array.from(collegeMap.entries())
                .map(([name, data]) => ({
                    name,
                    average_score: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length),
                    student_count: data.studentCount,
                    avatar: name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()
                }))
                .filter(college => college.name !== 'Unknown')
                .sort((a, b) => b.average_score - a.average_score)
                .slice(0, parseInt(limit))
                .map((college, index) => ({
                    ...college,
                    rank: index + 1
                }));

            console.log(`[Leaderboard] Returning ${leaderboard.length} colleges`);

            res.json({
                success: true,
                leaderboard,
                total: leaderboard.length
            });
        } catch (error) {
            console.error('[Leaderboard] Colleges error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve colleges leaderboard',
                details: error.message
            });
        }
    }

    /**
     * Get my college students leaderboard
     * GET /api/leaderboard/my-college/students
     */
    async getMyCollegeStudents(req, res) {
        try {
            const userId = req.user.id;
            const { limit = 10 } = req.query;

            console.log('[Leaderboard] Fetching my college students...');

            // Get user's college
            const { data: userProfile } = await supabaseAdmin
                .from('user_profiles')
                .select('college_name')
                .eq('id', userId)
                .single();

            if (!userProfile?.college_name) {
                return res.json({
                    success: true,
                    leaderboard: [],
                    college: 'Unknown',
                    total: 0
                });
            }

            const collegeName = userProfile.college_name;

            // Get all students from same college
            const { data: collegeProfiles } = await supabaseAdmin
                .from('user_profiles')
                .select('id, full_name, branch')
                .eq('college_name', collegeName);

            if (!collegeProfiles || collegeProfiles.length === 0) {
                return res.json({
                    success: true,
                    leaderboard: [],
                    college: collegeName,
                    total: 0
                });
            }

            const collegeUserIds = collegeProfiles.map(p => p.id);

            // Get scores for these users
            const { data: scores, error } = await supabaseAdmin
                .from('job_readiness_scores')
                .select('user_id, overall_score, calculated_at')
                .eq('is_current', true)
                .in('user_id', collegeUserIds)
                .order('overall_score', { ascending: false })
                .limit(parseInt(limit));

            if (error) throw error;

            // Format response
            const leaderboard = scores.map((score, index) => {
                const profile = collegeProfiles.find(p => p.id === score.user_id);
                const isCurrentUser = score.user_id === userId;

                return {
                    rank: index + 1,
                    user_id: score.user_id,
                    name: isCurrentUser ? 'You' : (profile?.full_name || 'Anonymous'),
                    score: Math.round(score.overall_score),
                    department: profile?.branch || 'General',
                    avatar: profile?.full_name ? profile.full_name[0].toUpperCase() : 'U',
                    highlight: isCurrentUser
                };
            });

            res.json({
                success: true,
                leaderboard,
                college: collegeName,
                total: leaderboard.length
            });
        } catch (error) {
            console.error('[Leaderboard] My college students error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve college students',
                details: error.message
            });
        }
    }

    /**
     * Get my college departments leaderboard
     * GET /api/leaderboard/my-college/departments
     */
    async getMyCollegeDepartments(req, res) {
        try {
            const userId = req.user.id;
            const { limit = 10 } = req.query;

            console.log('[Leaderboard] Fetching my college departments...');

            // Get user's college
            const { data: userProfile } = await supabaseAdmin
                .from('user_profiles')
                .select('college_name')
                .eq('id', userId)
                .single();

            if (!userProfile?.college_name) {
                return res.json({
                    success: true,
                    leaderboard: [],
                    college: 'Unknown',
                    total: 0
                });
            }

            const collegeName = userProfile.college_name;

            // Get all students from same college
            const { data: collegeProfiles } = await supabaseAdmin
                .from('user_profiles')
                .select('id, branch')
                .eq('college_name', collegeName);

            if (!collegeProfiles || collegeProfiles.length === 0) {
                return res.json({
                    success: true,
                    leaderboard: [],
                    college: collegeName,
                    total: 0
                });
            }

            const collegeUserIds = collegeProfiles.map(p => p.id);

            // Get scores for these users
            const { data: scores } = await supabaseAdmin
                .from('job_readiness_scores')
                .select('user_id, overall_score')
                .eq('is_current', true)
                .in('user_id', collegeUserIds);

            if (!scores || scores.length === 0) {
                return res.json({
                    success: true,
                    leaderboard: [],
                    college: collegeName,
                    total: 0
                });
            }

            // Group by department
            const deptMap = new Map();

            scores.forEach(score => {
                const profile = collegeProfiles.find(p => p.id === score.user_id);
                const deptName = profile?.branch || 'General';

                if (!deptMap.has(deptName)) {
                    deptMap.set(deptName, {
                        scores: [],
                        studentCount: 0
                    });
                }

                const dept = deptMap.get(deptName);
                dept.scores.push(score.overall_score);
                dept.studentCount++;
            });

            // Calculate averages and format
            const leaderboard = Array.from(deptMap.entries())
                .map(([name, data]) => ({
                    name,
                    average_score: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length),
                    student_count: data.studentCount,
                    avatar: name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase()
                }))
                .sort((a, b) => b.average_score - a.average_score)
                .slice(0, parseInt(limit))
                .map((dept, index) => ({
                    ...dept,
                    rank: index + 1
                }));

            res.json({
                success: true,
                leaderboard,
                college: collegeName,
                total: leaderboard.length
            });
        } catch (error) {
            console.error('[Leaderboard] My college departments error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve college departments',
                details: error.message
            });
        }
    }

    /**
     * Get user's rank and position
     * GET /api/leaderboard/my-rank
     */
    async getMyRank(req, res) {
        const userId = req.user.id;

        try {
            // Get user's score
            const { data: userScore, error: userError } = await supabaseAdmin
                .from('job_readiness_scores')
                .select('overall_score')
                .eq('user_id', userId)
                .eq('is_current', true)
                .single();

            if (userError || !userScore) {
                return res.json({
                    success: true,
                    rank: null,
                    score: 0,
                    message: 'No score found'
                });
            }

            // Count how many users have higher scores
            const { count, error: countError } = await supabaseAdmin
                .from('job_readiness_scores')
                .select('*', { count: 'exact', head: true })
                .eq('is_current', true)
                .gt('overall_score', userScore.overall_score);

            if (countError) throw countError;

            const rank = (count || 0) + 1;

            res.json({
                success: true,
                rank,
                score: Math.round(userScore.overall_score),
                total_users: count + 1
            });
        } catch (error) {
            console.error('Get my rank error:', error);
            res.status(500).json({
                success: false,
                error: 'Failed to retrieve rank',
                details: error.message
            });
        }
    }
}

module.exports = new LeaderboardController();
