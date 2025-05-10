const Resume = require('../models/resume');
const apiResponse = require('../utils/apiResponse');
const asyncHandler = require('express-async-handler');

/**
 * Create a new resume
 * @route POST /api/resumes
 * @access Private
 */
const createResume = asyncHandler(async (req, res) => {
  const { title, data } = req.body;
  
  if (!title || !data) {
    return apiResponse.error(res, 400, 'Title and data are required');
  }
  
  const resume = await Resume.create(req.userId, title, data);
  
  return apiResponse.success(res, 201, 'Resume created successfully', resume);
});

/**
 * Get all resumes for the authenticated user
 * @route GET /api/resumes
 * @access Private
 */
const getResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.getAllByUser(req.userId);
  
  return apiResponse.success(res, 200, 'Resumes retrieved successfully', resumes);
});

/**
 * Get a resume by ID
 * @route GET /api/resumes/:id
 * @access Private
 */
const getResumeById = asyncHandler(async (req, res) => {
  const resume = await Resume.getById(req.params.id, req.userId);
  
  if (!resume) {
    return apiResponse.error(res, 404, 'Resume not found');
  }
  
  return apiResponse.success(res, 200, 'Resume retrieved successfully', resume);
});

/**
 * Update a resume
 * @route PUT /api/resumes/:id
 * @access Private
 */
const updateResume = asyncHandler(async (req, res) => {
  const { title, data } = req.body;
  
  if (!title || !data) {
    return apiResponse.error(res, 400, 'Title and data are required');
  }
  
  const resume = await Resume.update(req.params.id, req.userId, { title, data });
  
  if (!resume) {
    return apiResponse.error(res, 404, 'Resume not found or unauthorized');
  }
  
  return apiResponse.success(res, 200, 'Resume updated successfully', resume);
});

/**
 * Delete a resume
 * @route DELETE /api/resumes/:id
 * @access Private
 */
const deleteResume = asyncHandler(async (req, res) => {
  const deleted = await Resume.delete(req.params.id, req.userId);
  
  if (!deleted) {
    return apiResponse.error(res, 404, 'Resume not found or unauthorized');
  }
  
  return apiResponse.success(res, 200, 'Resume deleted successfully');
});

module.exports = {
  createResume,
  getResumes,
  getResumeById,
  updateResume,
  deleteResume
};