const { supabaseAdmin } = require('../config/supabase');
const jwt = require('jsonwebtoken');
const logger = require('../utils/logger');

// Generate JWT tokens (same as auth.controller.js)
const generateTokens = (userId) => {
  const accessToken = jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

  const refreshToken = jwt.sign(
    { userId },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
  );

  return { accessToken, refreshToken };
};

/**
 * Sync user from Supabase to backend and generate JWT
 * This endpoint is called by frontend after Supabase authentication
 */
const syncUser = async (req, res) => {
  try {
    const { fullName } = req.body;
    const supabaseToken = req.headers.authorization?.replace('Bearer ', '');

    if (!supabaseToken) {
      return res.status(401).json({
        success: false,
        error: 'No Supabase token provided',
      });
    }

    // Verify the Supabase token
    const { data, error } = await supabaseAdmin.auth.getUser(supabaseToken);

    if (error || !data?.user) {
      logger.error('Supabase auth error:', error);
      return res.status(401).json({
        success: false,
        error: 'Invalid Supabase token',
      });
    }

    const user = data.user;

    // Best-effort profile lookup for response payload only.
    let userData = null;
    const { data: profileData, error: profileFetchError } = await supabaseAdmin
      .from('user_profiles')
      .select('full_name, avatar_url')
      .eq('id', user.id)
      .maybeSingle();

    if (profileFetchError) {
      logger.warn('Profile lookup failed during sync (non-blocking):', profileFetchError);
    } else {
      userData = profileData;
    }

    // Ensure canonical users row exists for features that FK to users.id (e.g., daily_tasks).
    const normalizedName = userData?.full_name || fullName || user.user_metadata?.full_name || user.email;
    const { data: existingAccount, error: accountFetchError } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('id', user.id)
      .maybeSingle();

    if (accountFetchError) {
      logger.error('Error checking users table during sync:', accountFetchError);
      return res.status(500).json({
        success: false,
        error: 'Failed to verify user account record',
      });
    }

    if (!existingAccount) {
      const { error: usersInsertError } = await supabaseAdmin
        .from('users')
        .insert({
          id: user.id,
          full_name: normalizedName
        });

      if (usersInsertError) {
        logger.error('Error creating users table record during sync:', usersInsertError);
        return res.status(500).json({
          success: false,
          error: 'Failed to create user account record',
        });
      }
    } else {
      const { error: usersUpdateError } = await supabaseAdmin
        .from('users')
        .update({
          full_name: normalizedName
        })
        .eq('id', user.id);

      if (usersUpdateError) {
        logger.error('Error updating users table record during sync:', usersUpdateError);
        return res.status(500).json({
          success: false,
          error: 'Failed to update user account record',
        });
      }
    }

    // Generate backend JWT tokens
    const tokens = generateTokens(user.id);

    logger.info(`User synced: ${user.email}`);

    res.status(200).json({
      success: true,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: normalizedName,
        avatarUrl: userData?.avatar_url,
      },
    });
  } catch (error) {
    logger.error('Sync user error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to sync user',
    });
  }
};

module.exports = { syncUser };
