const CoverLetter = require('../models/coverLetter');
const apiResponse = require('../utils/apiResponse');
const asyncHandler = require('express-async-handler');

/**
 * Create a new cover letter
 * @route POST /api/cover-letters
 * @access Private
 */
const createCoverLetter = asyncHandler(async (req, res) => {
  const { title, company, jobTitle, content, formData } = req.body;
  
  if (!title || !company || !jobTitle || !content || !formData) {
    return apiResponse.error(res, 400, 'All fields are required');
  }
  
  try {
    const coverLetter = await CoverLetter.create(
      req.userId, 
      title, 
      company, 
      jobTitle, 
      content, 
      formData
    );
    
    return apiResponse.success(res, 201, 'Cover letter created successfully', coverLetter);
  } catch (error) {
    console.error('Create cover letter error:', error);
    return apiResponse.error(res, 500, 'Error creating cover letter', error.message);
  }
});

/**
 * Get all cover letters for the authenticated user
 * @route GET /api/cover-letters
 * @access Private
 */
const getCoverLetters = asyncHandler(async (req, res) => {
  try {
    const coverLetters = await CoverLetter.getAllByUser(req.userId);
    
    return apiResponse.success(res, 200, 'Cover letters retrieved successfully', coverLetters);
  } catch (error) {
    console.error('Get cover letters error:', error);
    return apiResponse.error(res, 500, 'Error retrieving cover letters', error.message);
  }
});

/**
 * Get a cover letter by ID
 * @route GET /api/cover-letters/:id
 * @access Private
 */
const getCoverLetterById = asyncHandler(async (req, res) => {
  try {
    const coverLetter = await CoverLetter.getById(req.params.id, req.userId);
    
    if (!coverLetter) {
      return apiResponse.error(res, 404, 'Cover letter not found');
    }
    
    return apiResponse.success(res, 200, 'Cover letter retrieved successfully', coverLetter);
  } catch (error) {
    console.error('Get cover letter by ID error:', error);
    return apiResponse.error(res, 500, 'Error retrieving cover letter', error.message);
  }
});

/**
 * Update a cover letter
 * @route PUT /api/cover-letters/:id
 * @access Private
 */
const updateCoverLetter = asyncHandler(async (req, res) => {
  const { title, company, jobTitle, content, formData } = req.body;
  
  if (!title || !company || !jobTitle || !content || !formData) {
    return apiResponse.error(res, 400, 'All fields are required');
  }
  
  try {
    const coverLetter = await CoverLetter.update(
      req.params.id, 
      req.userId, 
      { title, company, jobTitle, content, formData }
    );
    
    if (!coverLetter) {
      return apiResponse.error(res, 404, 'Cover letter not found or unauthorized');
    }
    
    return apiResponse.success(res, 200, 'Cover letter updated successfully', coverLetter);
  } catch (error) {
    console.error('Update cover letter error:', error);
    return apiResponse.error(res, 500, 'Error updating cover letter', error.message);
  }
});

/**
 * Delete a cover letter
 * @route DELETE /api/cover-letters/:id
 * @access Private
 */
const deleteCoverLetter = asyncHandler(async (req, res) => {
  try {
    const deleted = await CoverLetter.delete(req.params.id, req.userId);
    
    if (!deleted) {
      return apiResponse.error(res, 404, 'Cover letter not found or unauthorized');
    }
    
    return apiResponse.success(res, 200, 'Cover letter deleted successfully');
  } catch (error) {
    console.error('Delete cover letter error:', error);
    return apiResponse.error(res, 500, 'Error deleting cover letter', error.message);
  }
});

module.exports = {
  createCoverLetter,
  getCoverLetters,
  getCoverLetterById,
  updateCoverLetter,
  deleteCoverLetter
};