const { supabaseAdmin } = require('../config/supabase');
const { success: successResponse, error: errorResponse } = require('../utils/response');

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
      .select('college_locked')
      .eq('id', userId)
      .single();

    // Prepare profile data
    let profileData = {
      id: userId,
      full_name,
      email,
      phone,
      date_of_birth,
      gender,
      address,
      city,
      state,
      country: country || 'India',
      graduation_year,
      degree,
      branch,
      cgpa,
      profile_completed: true,
      updated_at: new Date().toISOString()
    };

    // If college info is being set for the first time
    if (!existingProfile || !existingProfile.college_locked) {
      profileData.college_name = college_name;
      profileData.roll_number = roll_number;
      profileData.college_locked = true; // Lock college info after first save
    }

    const { data: profile, error } = await supabaseAdmin
      .from('user_profiles')
      .upsert(profileData, { onConflict: 'id' })
      .select()
      .single();

    if (error) throw error;

    return successResponse(res, { 
      profile,
      message: 'Profile saved successfully' 
    });
  } catch (error) {
    console.error('Error upserting user profile:', error);
    return errorResponse(res, 'Failed to save user profile', 500);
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

module.exports = {
  getUserProfile,
  upsertUserProfile,
  checkOnboardingStatus,
  completeOnboarding,
  getJobRoles,
  getUserRoles,
  selectJobRole
};
