const { supabase, supabaseAdmin } = require('../config');
const jwt = require('jsonwebtoken');
const { success, error } = require('../utils/response');
const logger = require('../utils/logger');
const { sendEmail } = require('../../services/emailService');

// Generate JWT tokens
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

// Register with email/password
const register = async (req, res) => {
  try {
    const { email, password, fullName } = req.body;

    // Register user with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName
        }
      }
    });

    if (authError) {
      return error(res, authError.message, 400);
    }

    // Create user record in database
    const { data: userData, error: dbError } = await supabaseAdmin
      .from('users')
      .insert([
        {
          id: authData.user.id,
          email: authData.user.email,
          full_name: fullName,
          role: 'student'
        }
      ])
      .select()
      .single();

    if (dbError) {
      logger.error('Database error during registration:', dbError);
      return error(res, 'Failed to create user record', 500);
    }

    // Generate JWT tokens
    const tokens = generateTokens(authData.user.id);

    // Send welcome email (async, don't wait for it)
    sendEmail(email, 'welcome', userData).catch(err => {
      logger.error('Failed to send welcome email:', err);
    });

    return success(res, {
      user: userData,
      ...tokens
    }, 'Registration successful', 201);

  } catch (err) {
    logger.error('Registration error:', err);
    return error(res, 'Registration failed', 500);
  }
};

// Login with email/password
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Sign in with Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (authError) {
      return error(res, 'Invalid credentials', 401);
    }

    // Get user data from database
    const { data: userData, error: dbError } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (dbError || !userData) {
      return error(res, 'User not found', 404);
    }

    // Update last login
    await supabaseAdmin
      .from('users')
      .update({ last_login: new Date().toISOString() })
      .eq('id', authData.user.id);

    // Generate JWT tokens
    const tokens = generateTokens(authData.user.id);

    return success(res, {
      user: userData,
      ...tokens
    }, 'Login successful');

  } catch (err) {
    logger.error('Login error:', err);
    return error(res, 'Login failed', 500);
  }
};

// OAuth login (Google, GitHub, Microsoft)
const oauthLogin = async (req, res) => {
  try {
    const { provider } = req.params; // 'google', 'github', 'azure'

    const validProviders = ['google', 'github', 'azure'];
    if (!validProviders.includes(provider)) {
      return error(res, 'Invalid OAuth provider', 400);
    }

    const { data, error: oauthError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${process.env.FRONTEND_URL}/auth/callback`
      }
    });

    if (oauthError) {
      return error(res, oauthError.message, 400);
    }

    return success(res, { url: data.url }, 'Redirect to OAuth provider');

  } catch (err) {
    logger.error('OAuth error:', err);
    return error(res, 'OAuth authentication failed', 500);
  }
};

// Handle OAuth callback
const oauthCallback = async (req, res) => {
  try {
    const { code, state } = req.query;

    const { data: authData, error: authError } = await supabase.auth.exchangeCodeForSession(code);

    if (authError) {
      return error(res, authError.message, 400);
    }

    // Check if user exists in database
    let { data: userData } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    // Create user if doesn't exist
    if (!userData) {
      const { data: newUser, error: createError } = await supabaseAdmin
        .from('users')
        .insert([
          {
            id: authData.user.id,
            email: authData.user.email,
            full_name: authData.user.user_metadata.full_name || authData.user.email.split('@')[0],
            profile_picture_url: authData.user.user_metadata.avatar_url || null,
            role: 'student'
          }
        ])
        .select()
        .single();

      if (createError) {
        logger.error('Error creating user from OAuth:', createError);
        return error(res, 'Failed to create user', 500);
      }

      userData = newUser;
    }

    // Generate JWT tokens
    const tokens = generateTokens(authData.user.id);

    return success(res, {
      user: userData,
      ...tokens
    }, 'OAuth login successful');

  } catch (err) {
    logger.error('OAuth callback error:', err);
    return error(res, 'OAuth callback failed', 500);
  }
};

// Refresh access token
const refreshToken = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return error(res, 'Refresh token required', 400);
    }

    // Verify refresh token
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);

    // Generate new tokens
    const tokens = generateTokens(decoded.userId);

    return success(res, tokens, 'Token refreshed successfully');

  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return error(res, 'Invalid or expired refresh token', 401);
    }

    logger.error('Token refresh error:', err);
    return error(res, 'Token refresh failed', 500);
  }
};

// Logout
const logout = async (req, res) => {
  try {
    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      return error(res, signOutError.message, 400);
    }

    return success(res, null, 'Logout successful');

  } catch (err) {
    logger.error('Logout error:', err);
    return error(res, 'Logout failed', 500);
  }
};

// Get current user
const getCurrentUser = async (req, res) => {
  try {
    const user = req.user;

    return success(res, { user }, 'User retrieved successfully');

  } catch (err) {
    logger.error('Get current user error:', err);
    return error(res, 'Failed to get user', 500);
  }
};

module.exports = {
  register,
  login,
  oauthLogin,
  oauthCallback,
  refreshToken,
  logout,
  getCurrentUser
};
