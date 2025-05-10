const { pool } = require('../config/db');

/**
 * User model with database operations
 */
const User = {
  /**
   * Create or find a user by clerk ID
   * @param {string} clerkId - The Clerk user ID
   * @param {string} email - User's email 
   * @param {string} name - User's name (optional)
   * @returns {Promise<object>} - The user
   */
  findOrCreate: async (clerkId, email, name = null) => {
    try {
      // Check if user exists
      const [users] = await pool.query(
        'SELECT id, clerk_id, email, name, created_at, updated_at FROM users WHERE clerk_id = ?',
        [clerkId]
      );
      
      // If user exists, return it
      if (users.length > 0) {
        return {
          id: users[0].id,
          clerkId: users[0].clerk_id,
          email: users[0].email,
          name: users[0].name,
          createdAt: users[0].created_at,
          updatedAt: users[0].updated_at
        };
      }
      
      // If user doesn't exist, create one
      const [result] = await pool.query(
        'INSERT INTO users (clerk_id, email, name) VALUES (?, ?, ?)',
        [clerkId, email, name]
      );
      
      const [newUser] = await pool.query(
        'SELECT id, clerk_id, email, name, created_at, updated_at FROM users WHERE id = ?',
        [result.insertId]
      );
      
      return {
        id: newUser[0].id,
        clerkId: newUser[0].clerk_id,
        email: newUser[0].email,
        name: newUser[0].name,
        createdAt: newUser[0].created_at,
        updatedAt: newUser[0].updated_at
      };
    } catch (error) {
      throw new Error(`Error finding or creating user: ${error.message}`);
    }
  },
  
  /**
   * Get user by clerk ID
   * @param {string} clerkId - The Clerk user ID
   * @returns {Promise<object|null>} - The user or null if not found
   */
  getByClerkId: async (clerkId) => {
    try {
      const [users] = await pool.query(
        'SELECT id, clerk_id, email, name, created_at, updated_at FROM users WHERE clerk_id = ?',
        [clerkId]
      );
      
      if (users.length === 0) {
        return null;
      }
      
      return {
        id: users[0].id,
        clerkId: users[0].clerk_id,
        email: users[0].email,
        name: users[0].name,
        createdAt: users[0].created_at,
        updatedAt: users[0].updated_at
      };
    } catch (error) {
      throw new Error(`Error getting user: ${error.message}`);
    }
  },
  
  /**
   * Update user information
   * @param {string} clerkId - The Clerk user ID
   * @param {object} updates - The updates to apply
   * @returns {Promise<object|null>} - The updated user or null if not found
   */
  update: async (clerkId, updates) => {
    try {
      const { email, name } = updates;
      
      // Update user
      const [result] = await pool.query(
        'UPDATE users SET email = ?, name = ? WHERE clerk_id = ?',
        [email, name, clerkId]
      );
      
      if (result.affectedRows === 0) {
        return null;
      }
      
      // Get updated user
      const [users] = await pool.query(
        'SELECT id, clerk_id, email, name, created_at, updated_at FROM users WHERE clerk_id = ?',
        [clerkId]
      );
      
      return {
        id: users[0].id,
        clerkId: users[0].clerk_id,
        email: users[0].email,
        name: users[0].name,
        createdAt: users[0].created_at,
        updatedAt: users[0].updated_at
      };
    } catch (error) {
      throw new Error(`Error updating user: ${error.message}`);
    }
  }
};

module.exports = User;