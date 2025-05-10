const { pool } = require('../config/db');

/**
 * Cover Letter model with database operations
 */
const CoverLetter = {
  /**
   * Create a new cover letter
   * @param {string} userId - The Clerk user ID (string)
   * @param {string} title - The cover letter title
   * @param {string} company - The company name
   * @param {string} jobTitle - The job title
   * @param {string} content - The cover letter content (HTML)
   * @param {object} formData - The form data used to generate the cover letter
   * @returns {Promise<object>} - The created cover letter
   */
  create: async (userId, title, company, jobTitle, content, formData) => {
    try {
      // First ensure the user exists in our local users table
      await ensureUserExists(userId);
  
      // Validate and stringify formData
      let jsonFormData;
      try {
        jsonFormData = JSON.stringify(formData);
      } catch (err) {
        throw new Error('Form data must be a valid JSON-serializable object');
      }
  
      const [result] = await pool.query(
        'INSERT INTO cover_letters (clerk_user_id, title, company, job_title, content, form_data) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, title, company, jobTitle, content, jsonFormData]
      );
  
      const [newCoverLetter] = await pool.query(
        'SELECT id, clerk_user_id, title, company, job_title, content, form_data, created_at, updated_at FROM cover_letters WHERE id = ?',
        [result.insertId]
      );
  
      const coverLetterData = newCoverLetter[0].form_data;
      return {
        id: newCoverLetter[0].id,
        userId: newCoverLetter[0].clerk_user_id,
        title: newCoverLetter[0].title,
        company: newCoverLetter[0].company,
        jobTitle: newCoverLetter[0].job_title,
        content: newCoverLetter[0].content,
        formData: typeof coverLetterData === 'string' ? JSON.parse(coverLetterData) : coverLetterData,
        createdAt: newCoverLetter[0].created_at,
        updatedAt: newCoverLetter[0].updated_at
      };
    } catch (error) {
      console.error('Create Cover Letter Error:', error);
      throw new Error(`Error creating cover letter: ${error.message}`);
    }
  },
  
  /**
   * Get all cover letters for a user
   * @param {string} userId - The Clerk user ID
   * @returns {Promise<Array>} - Array of cover letters
   */
  getAllByUser: async (userId) => {
    try {
      // Ensure the user exists in our local users table
      await ensureUserExists(userId);
      
      const [coverLetters] = await pool.query(
        'SELECT id, clerk_user_id, title, company, job_title, created_at, updated_at FROM cover_letters WHERE clerk_user_id = ? ORDER BY updated_at DESC',
        [userId]
      );
      
      return coverLetters.map(coverLetter => ({
        id: coverLetter.id,
        userId: coverLetter.clerk_user_id,
        title: coverLetter.title,
        company: coverLetter.company,
        jobTitle: coverLetter.job_title,
        createdAt: coverLetter.created_at,
        updatedAt: coverLetter.updated_at
      }));
    } catch (error) {
      throw new Error(`Error fetching cover letters: ${error.message}`);
    }
  },
  
  /**
   * Get a cover letter by ID
   * @param {number} id - The cover letter ID
   * @param {string} userId - The Clerk user ID
   * @returns {Promise<object|null>} - The cover letter or null if not found
   */
  getById: async (id, userId) => {
    try {
      const [coverLetters] = await pool.query(
        'SELECT id, clerk_user_id, title, company, job_title, content, form_data, created_at, updated_at FROM cover_letters WHERE id = ? AND clerk_user_id = ?',
        [id, userId]
      );
      
      if (coverLetters.length === 0) {
        return null;
      }
      
      const coverLetter = coverLetters[0];
      return {
        id: coverLetter.id,
        userId: coverLetter.clerk_user_id,
        title: coverLetter.title,
        company: coverLetter.company,
        jobTitle: coverLetter.job_title,
        content: coverLetter.content,
        formData: typeof coverLetter.form_data === 'string' ? JSON.parse(coverLetter.form_data) : coverLetter.form_data,
        createdAt: coverLetter.created_at,
        updatedAt: coverLetter.updated_at
      };
    } catch (error) {
      throw new Error(`Error fetching cover letter: ${error.message}`);
    }
  },
  
  /**
   * Update a cover letter
   * @param {number} id - The cover letter ID
   * @param {string} userId - The Clerk user ID
   * @param {object} updates - The updates to apply
   * @returns {Promise<object|null>} - The updated cover letter or null if not found
   */
  update: async (id, userId, updates) => {
    try {
      // First check if the cover letter exists and belongs to the user
      const [existingCoverLetters] = await pool.query(
        'SELECT id FROM cover_letters WHERE id = ? AND clerk_user_id = ?',
        [id, userId]
      );
      
      if (existingCoverLetters.length === 0) {
        return null;
      }
      
      const { title, company, jobTitle, content, formData } = updates;
      
      await pool.query(
        'UPDATE cover_letters SET title = ?, company = ?, job_title = ?, content = ?, form_data = ? WHERE id = ? AND clerk_user_id = ?',
        [title, company, jobTitle, content, JSON.stringify(formData), id, userId]
      );
      
      // Get the updated cover letter
      const [updatedCoverLetters] = await pool.query(
        'SELECT id, clerk_user_id, title, company, job_title, content, form_data, created_at, updated_at FROM cover_letters WHERE id = ?',
        [id]
      );
      
      const coverLetter = updatedCoverLetters[0];
      return {
        id: coverLetter.id,
        userId: coverLetter.clerk_user_id,
        title: coverLetter.title,
        company: coverLetter.company,
        jobTitle: coverLetter.job_title,
        content: coverLetter.content,
        formData: typeof coverLetter.form_data === 'string' ? JSON.parse(coverLetter.form_data) : coverLetter.form_data,
        createdAt: coverLetter.created_at,
        updatedAt: coverLetter.updated_at
      };
    } catch (error) {
      throw new Error(`Error updating cover letter: ${error.message}`);
    }
  },
  
  /**
   * Delete a cover letter
   * @param {number} id - The cover letter ID
   * @param {string} userId - The Clerk user ID
   * @returns {Promise<boolean>} - True if deleted, false if not found
   */
  delete: async (id, userId) => {
    try {
      const [result] = await pool.query(
        'DELETE FROM cover_letters WHERE id = ? AND clerk_user_id = ?',
        [id, userId]
      );
      
      return result.affectedRows > 0;
    } catch (error) {
      throw new Error(`Error deleting cover letter: ${error.message}`);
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
        [clerkUserId, `${clerkUserId}@placeholder.com`]
      );
    }
    
    return true;
  } catch (error) {
    throw new Error(`Error ensuring user exists: ${error.message}`);
  }
}

module.exports = CoverLetter;