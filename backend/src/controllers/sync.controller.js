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

    // Check if user exists in our user_profiles table
    const { data: existingUser, error: fetchError } = await supabaseAdmin
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    let userData;

    if (fetchError && fetchError.code === 'PGRST116') {
      // User doesn't exist, create them
      const { data: newUser, error: insertError } = await supabaseAdmin
        .from('user_profiles')
        .insert({
          id: user.id,
          email: user.email,
          full_name: fullName || user.user_metadata?.full_name,
          college_name: 'Not Provided', // Default required fields
          roll_number: `TEMP-${user.id.substring(0, 8)}`
        })
        .select()
        .single();

      if (insertError) {
        logger.error('Error creating user:', insertError);
        return res.status(500).json({
          success: false,
          error: 'Failed to create user in database',
        });
      }

      userData = newUser;
    } else if (fetchError) {
      logger.error('Database fetch error:', fetchError);
      return res.status(500).json({
        success: false,
        error: 'Database error',
      });
    } else {
      userData = existingUser;
    }

    // Ensure canonical users row exists for features that FK to users.id (e.g., daily_tasks).
    const { error: usersUpsertError } = await supabaseAdmin
      .from('users')
      .upsert({
        id: user.id,
        email: user.email,
        full_name: userData?.full_name || fullName || user.user_metadata?.full_name || user.email,
        role: 'student',
        updated_at: new Date().toISOString()
      }, { onConflict: 'id' });

    if (usersUpsertError) {
      logger.error('Error syncing users table:', usersUpsertError);
      return res.status(500).json({
        success: false,
        error: 'Failed to sync user account record',
      });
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
        fullName: userData?.full_name,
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
