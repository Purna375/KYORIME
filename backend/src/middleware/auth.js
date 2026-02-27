const jwt = require('jsonwebtoken');
const { supabaseAdmin } = require('../config');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided'
      });
    }

    const token = authHeader.substring(7);

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Special handling for internal admin platform account
    if (decoded.userId === 'admin-platform') {
      req.user = {
        id: 'admin-platform',
        email: 'admin@kyorime.com',
        userId: 'admin-platform',
        role: 'admin',
        full_name: 'Super Admin'
      };
      return next();
    }

    // Special handling for placement officers
    if (decoded.role === 'placement_officer') {
      req.user = {
        id: decoded.authUserId,  // auth.users.id for DB queries if needed
        userId: decoded.userId,   // placement_officers.id for officer-specific queries
        authUserId: decoded.authUserId,
        role: 'placement_officer',
        college: decoded.college
      };
      return next();
    }

    // Get user from Supabase Auth (for standard users)
    const { data: { user }, error } = await supabaseAdmin.auth.admin.getUserById(decoded.userId);

    if (error || !user) {
      console.error('[Auth] User fetch error:', error);
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    // Attach user to request with userId field
    req.user = {
      id: user.id,
      email: user.email,
      userId: user.id, // Ensure userId is available for compatibility
      ...user.user_metadata
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    }

    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    }

    console.error('[Auth] Authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication error',
      error: error.message
    });
  }
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }

    const token = authHeader.substring(7);
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const { data: { user } } = await supabaseAdmin.auth.admin.getUserById(decoded.userId);

    req.user = user ? {
      id: user.id,
      email: user.email,
      userId: user.id,
      ...user.user_metadata
    } : null;

    next();
  } catch (error) {
    req.user = null;
    next();
  }
};

module.exports = {
  authenticate,
  authenticateToken: authenticate, // Alias for compatibility
  optionalAuth
};
