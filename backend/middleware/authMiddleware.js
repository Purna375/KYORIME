const { clerkClient } = require('@clerk/clerk-sdk-node');
const apiResponse = require('../utils/apiResponse');
const config = require('../config/config');

/**
 * Authentication middleware that verifies JWT tokens from Clerk
 */
const protect = async (req, res, next) => {
  try {
    // Check for token in Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return apiResponse.error(res, 401, 'Not authorized, no token');
    }

    const token = authHeader.split(' ')[1];
    
    // Since we're using Clerk, we should use req.auth from the Clerk middleware
    // This assumes clerkExpressWithAuth middleware has been applied before this middleware
    if (!req.auth?.userId) {
      return apiResponse.error(res, 401, 'Not authorized, invalid token');
    }
    
    // Set the userId on the request object for use in controllers
    req.userId = req.auth.userId;
    
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return apiResponse.error(res, 401, 'Not authorized, token failed');
  }
};

module.exports = { protect };