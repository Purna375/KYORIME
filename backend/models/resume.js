const { pool } = require('../config/db');

/**
 * Resume model with database operations
 */
const Resume = {
  /**
   * Create a new resume
   * @param {string} userId - The Clerk user ID (string)
   * @param {string} title - The resume title
   * @param {object} data - The resume data
   * @returns {Promise<object>} - The created resume
   */

  create: async (userId, title, data) => {
    try {
      // First ensure the user exists in our local users table
      await ensureUserExists(userId);
  
      // Validate and stringify data
      let jsonData;
      try {
        jsonData = JSON.stringify(data);
      } catch (err) {
        throw new Error('Resume data must be a valid JSON-serializable object');
      }
  
      const [result] = await pool.query(
        'INSERT INTO resumes (clerk_user_id, title, data) VALUES (?, ?, ?)',
        [userId, title, jsonData]
      );
  
      const [newResume] = await pool.query(
        'SELECT id, clerk_user_id, title, data, created_at, updated_at FROM resumes WHERE id = ?',
        [result.insertId]
      );
  
      const resumeData = newResume[0].data;
return {
  id: newResume[0].id,
  userId: newResume[0].clerk_user_id,
  title: newResume[0].title,
  data: typeof resumeData === 'string' ? JSON.parse(resumeData) : resumeData,
  createdAt: newResume[0].created_at,
  updatedAt: newResume[0].updated_at
};
    } catch (error) {
      console.error('Create Resume Error:', error, 'Input data:', data);
      throw new Error(`Error creating resume: ${error.message}`);
    }
  },  
  
  getAllByUser: async (userId) => {
    try {
      // Ensure the user exists in our local users table
      await ensureUserExists(userId);
      
      const [resumes] = await pool.query(
        'SELECT id, clerk_user_id, title, created_at, updated_at FROM resumes WHERE clerk_user_id = ? ORDER BY updated_at DESC',
        [userId]
      );
      
      return resumes.map(resume => ({
        id: resume.id,
        userId: resume.clerk_user_id,
        title: resume.title,
        createdAt: resume.created_at,
        updatedAt: resume.updated_at
      }));
    } catch (error) {
      throw new Error(`Error fetching resumes: ${error.message}`);
    }
  },
  
  getById: async (id, userId) => {
    try {
      const [resumes] = await pool.query(
        'SELECT id, clerk_user_id, title, data, created_at, updated_at FROM resumes WHERE id = ? AND clerk_user_id = ?',
        [id, userId]
      );
      
      if (resumes.length === 0) {
        return null;
      }
      
      const resume = resumes[0];
      return {
        id: resume.id,
        userId: resume.clerk_user_id,
        title: resume.title,
        data: typeof resume.data === 'string' ? JSON.parse(resume.data) : resume.data,
        createdAt: resume.created_at,
        updatedAt: resume.updated_at
      };
    } catch (error) {
      throw new Error(`Error fetching resume: ${error.message}`);
    }
  },
  
  update: async (id, userId, updates) => {
    try {
      // First check if the resume exists and belongs to the user
      const [existingResumes] = await pool.query(
        'SELECT id FROM resumes WHERE id = ? AND clerk_user_id = ?',
        [id, userId]
      );
      
      if (existingResumes.length === 0) {
        return null;
      }
      
      const { title, data } = updates;
      
      await pool.query(
        'UPDATE resumes SET title = ?, data = ? WHERE id = ? AND clerk_user_id = ?',
        [title, JSON.stringify(data), id, userId]
      );
      
      // Get the updated resume
      const [updatedResumes] = await pool.query(
        'SELECT id, clerk_user_id, title, data, created_at, updated_at FROM resumes WHERE id = ?',
        [id]
      );
      
      const resume = updatedResumes[0];
      return {
        id: resume.id,
        userId: resume.clerk_user_id,
        title: resume.title,
        data: typeof resume.data === 'string' ? JSON.parse(resume.data) : resume.data,
        createdAt: resume.created_at,
        updatedAt: resume.updated_at
      };
    } catch (error) {
      throw new Error(`Error updating resume: ${error.message}`);
    }
  },
  
  delete: async (id, userId) => {
    try {
      const [result] = await pool.query(
        'DELETE FROM resumes WHERE id = ? AND clerk_user_id = ?',
        [id, userId]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error deleting resume: ${error.message}`);
    }
  }
};

/**
 * Helper function to make sure a user exists in our database
 * This creates a local record for Clerk users if they don't exist
 */
async function ensureUserExists(clerkUserId) {
  try {
    // Check if user exists
    const [users] = await pool.query(
      'SELECT id FROM users WHERE clerk_id = ?', 
      [clerkUserId]
    );
    
    // If user doesn't exist, create them
    if (users.length === 0) {
      await pool.query(
        'INSERT INTO users (clerk_id, email) VALUES (?, ?)',
        [clerkUserId, `${clerkUserId}@placeholder.com`] // We use a placeholder email since we don't have actual email
      );
    }
    
    return true;
  } catch (error) {
    throw new Error(`Error ensuring user exists: ${error.message}`);
  }
}

module.exports = Resume;