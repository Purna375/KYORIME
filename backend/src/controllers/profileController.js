const { supabaseAdmin } = require('../config/supabase');
const { success: successResponse, error: errorResponse } = require('../utils/response');
const { sendEmail } = require('../services/emailService');

/**
 * Get user profile
 */
const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: profile, error } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      throw error;
    }

    return successResponse(res, { profile: profile || null });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return errorResponse(res, 'Failed to fetch user profile', 500);
  }
};

/**
 * Create or update user profile
 */
const upsertUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      full_name,
      email,
      phone,
      date_of_birth,
      gender,
      address,
      city,
      state,
      country,
      college_name,
      roll_number,
      graduation_year,
      degree,
      branch,
      cgpa
    } = req.body;

    // Check if profile already exists
    const { data: existingProfile } = await supabaseAdmin
      .from('user_profiles')
      .select('college_locked, college_name, roll_number')
      .eq('id', userId)
      .single();

    // Check if user is trying to change locked college information
    if (existingProfile && existingProfile.college_locked) {
      const isChangingCollege = college_name && college_name !== existingProfile.college_name;
      const isChangingRollNumber = roll_number && roll_number !== existingProfile.roll_number;
      
      if (isChangingCollege || isChangingRollNumber) {
        return errorResponse(res, 
          '🔒 College name and roll number cannot be changed once set. Please contact support if you need to update this information.', 
          400
        );
      }
    }

    // Prepare profile data
    let profileData = {
      id: userId,
      full_name,
      email,
      phone,
      date_of_birth: date_of_birth || null,
      gender,
      address,
      city,
      state,
      country: country || 'India',
      graduation_year: graduation_year || null,
      degree,
      branch,
      cgpa: cgpa || null,
      profile_completed: true,
      updated_at: new Date().toISOString()
    };

    // Handle college information
    if (!existingProfile || !existingProfile.college_locked) {
      // First time setting college info - allow it and lock it
      profileData.college_name = college_name;
      profileData.roll_number = roll_number;
      profileData.college_locked = true;
    } else {
      // College is locked - keep existing values
      profileData.college_name = existingProfile.college_name;
      profileData.roll_number = existingProfile.roll_number;
      profileData.college_locked = true;
    }

    const { data: profile, error } = await supabaseAdmin
      .from('user_profiles')
      .upsert(profileData, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;

    // Send profile updated email
    try {
      // Check if this was a significant update (not just first-time profile creation)
      if (existingProfile && existingProfile.college_locked) {
        const changes = [];
        if (full_name) changes.push('Name');
        if (phone) changes.push('Phone');
        if (address || city || state) changes.push('Address');
        if (cgpa) changes.push('Academic Information');
        
        if (changes.length > 0) {
          await sendEmail(email, 'profileUpdated', {
            userName: full_name,
            changes: changes
          });
          console.log(`✓ Profile update email sent to ${email}`);
        }
      }
    } catch (emailError) {
      console.error('Failed to send profile update email:', emailError);
    }

    return successResponse(res, {
      profile,
      message: 'Profile saved successfully'
    });
  } catch (error) {
    console.error('Error upserting user profile:', error);
    
    // Handle specific error types
    if (error.code === '23505') {
      // Duplicate key constraint violation
      if (error.details && error.details.includes('college_name, roll_number')) {
        return errorResponse(res, 
          '⚠️ This roll number is already registered for this college. Please verify your roll number or contact support.', 
          400
        );
      }
      return errorResponse(res, 
        '⚠️ This information is already registered. Please check your details and try again.', 
        400
      );
    }
    
    if (error.code === '23503') {
      // Foreign key constraint violation
      return errorResponse(res, 
        '⚠️ Invalid reference. Please refresh the page and try again.', 
        400
      );
    }
    
    return errorResponse(res, 
      'Failed to save user profile. Please try again or contact support if the issue persists.', 
      500
    );
  }
};

/**
 * Check if user has completed onboarding
 */
const checkOnboardingStatus = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: profile, error } = await supabaseAdmin
      .from('user_profiles')
      .select('profile_completed, onboarding_completed')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    const status = {
      hasProfile: !!profile,
      profileCompleted: profile?.profile_completed || false,
      onboardingCompleted: profile?.onboarding_completed || false,
      needsOnboarding: !profile || !profile.onboarding_completed
    };

    return successResponse(res, status);
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    return errorResponse(res, 'Failed to check onboarding status', 500);
  }
};

/**
 * Mark onboarding as complete
 */
const completeOnboarding = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .update({
        onboarding_completed: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;

    return successResponse(res, {
      message: 'Onboarding completed successfully',
      profile: data
    });
  } catch (error) {
    console.error('Error completing onboarding:', error);
    return errorResponse(res, 'Failed to complete onboarding', 500);
  }
};

/**
 * Get all available job roles
 */
const getJobRoles = async (req, res) => {
  try {
    const { data: roles, error } = await supabaseAdmin
      .from('job_roles')
      .select('*')
      .order('role_category', { ascending: true });

    if (error) throw error;

    return successResponse(res, { roles });
  } catch (error) {
    console.error('Error fetching job roles:', error);
    return errorResponse(res, 'Failed to fetch job roles', 500);
  }
};

/**
 * Get user's selected roles
 */
const getUserRoles = async (req, res) => {
  try {
    const userId = req.user.id;

    const { data: userRoles, error } = await supabaseAdmin
      .from('user_roles')
      .select(`
        *,
        job_roles (
          id,
          role_name,
          role_category,
          description,
          required_skills
        )
      `)
      .eq('user_id', userId)
      .order('is_primary', { ascending: false });

    if (error) throw error;

    return successResponse(res, { roles: userRoles || [] });
  } catch (error) {
    console.error('Error fetching user roles:', error);
    return errorResponse(res, 'Failed to fetch user roles', 500);
  }
};

/**
 * Select a job role for the user
 */
const selectJobRole = async (req, res) => {
  try {
    const userId = req.user.id;
    const { role_id, is_primary } = req.body;

    if (!role_id) {
      return errorResponse(res, 'Role ID is required', 400);
    }

    // If this is set as primary, unset all other primary roles
    if (is_primary) {
      await supabaseAdmin
        .from('user_roles')
        .update({ is_primary: false })
        .eq('user_id', userId);
    }

    const { data: userRole, error } = await supabaseAdmin
      .from('user_roles')
      .upsert({
        user_id: userId,
        role_id: parseInt(role_id),
        is_primary: is_primary || false,
        selected_at: new Date().toISOString()
      }, { onConflict: 'user_id,role_id' })
      .select(`
        *,
        job_roles (
          id,
          role_name,
          role_category,
          description,
          required_skills
        )
      `)
      .single();

    if (error) throw error;

    return successResponse(res, {
      role: userRole,
      message: 'Role selected successfully'
    });
  } catch (error) {
    console.error('Error selecting job role:', error);
    return errorResponse(res, 'Failed to select job role', 500);
  }
};

/**
 * Delete user account and all associated data
 * Uses CASCADE to automatically delete from all related tables
 */
const deleteUserAccount = async (req, res) => {
  try {
    const userId = req.user.id;
    console.log('Attempting to delete account for user:', userId);

    // Delete from Supabase Auth - CASCADE will handle everything else
    // This will automatically delete from:
    // - user_profiles (CASCADE)
    // - user_roles (CASCADE)
    // - job_readiness_scores (CASCADE)
    // - user_assessments (CASCADE)
    // - user_skills (CASCADE)
    // - enrollments (CASCADE)
    // - course_views (CASCADE)
    // - courses (CASCADE)
    // - portfolios (CASCADE)
    // - presentations (CASCADE)
    // - quiz_attempts (CASCADE)
    // - quizzes (CASCADE via SET NULL or CASCADE)
    // - resume_readiness_analyses (CASCADE)
    // - resumes (CASCADE)
    // - daily_tasks (CASCADE)
    // - competition_submissions (CASCADE)
    // - user_resumes (CASCADE)
    // - interviews (CASCADE)
    // - and ALL other tables with ON DELETE CASCADE
    
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);

    if (authError) {
      console.error('Auth deletion error:', authError);
      if (authError.status === 404) {
        return errorResponse(res, 'User not found', 404);
      }
      return errorResponse(res, `Failed to delete account: ${authError.message}`, 500);
    }

    console.log('✅ User account and all associated data deleted successfully via CASCADE');

    return successResponse(res, {
      message: 'Account deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting user account:', error);
    return errorResponse(res, error.message || 'Failed to delete user account', 500);
  }
};

module.exports = {
  getUserProfile,
  upsertUserProfile,
  checkOnboardingStatus,
  completeOnboarding,
  getJobRoles,
  getUserRoles,
  selectJobRole,
  deleteUserAccount
};
