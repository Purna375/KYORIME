const User = require('../models/user');
const apiResponse = require('../utils/apiResponse');
const asyncHandler = require('express-async-handler');
const { clerkClient } = require('@clerk/clerk-sdk-node');

/**
 * Sync user data from Clerk to our database
 * @route GET /api/auth/sync
 * @access Private
 */
const syncUser = asyncHandler(async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;
    
    // Get user details from Clerk
    const clerkUser = await clerkClient.users.getUser(clerkUserId);
    
    // Get primary email
    const primaryEmailObj = clerkUser.emailAddresses.find(
      email => email.id === clerkUser.primaryEmailAddressId
    );
    
    const email = primaryEmailObj ? primaryEmailObj.emailAddress : `${clerkUserId}@placeholder.com`;
    const name = clerkUser.firstName ? `${clerkUser.firstName} ${clerkUser.lastName || ''}`.trim() : null;
    
    // Create or update user in our database
    const user = await User.findOrCreate(clerkUserId, email, name);
    
    return apiResponse.success(res, 200, 'User synced successfully', { user });
  } catch (error) {
    console.error('User sync error:', error);
    return apiResponse.error(res, 500, 'Error syncing user', error.message);
  }
});

/**
 * Get current user profile
 * @route GET /api/auth/me
 * @access Private
 */
const getCurrentUser = asyncHandler(async (req, res) => {
  try {
    const clerkUserId = req.auth.userId;
    const user = await User.getByClerkId(clerkUserId);
    
    if (!user) {
      return apiResponse.error(res, 404, 'User not found');
    }
    
    return apiResponse.success(res, 200, 'User retrieved successfully', { user });
  } catch (error) {
    console.error('Get current user error:', error);
    return apiResponse.error(res, 500, 'Error retrieving user', error.message);
  }
});

module.exports = {
  syncUser,
  getCurrentUser
};