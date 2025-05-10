/**
 * Standard API response format
 */
const apiResponse = {
    /**
     * Success response
     * @param {Object} res - Express response object
     * @param {number} statusCode - HTTP status code
     * @param {string} message - Success message
     * @param {*} data - Response data
     */
    success: (res, statusCode = 200, message = 'Success', data = {}) => {
      return res.status(statusCode).json({
        success: true,
        message,
        data
      });
    },
    
    /**
     * Error response
     * @param {Object} res - Express response object
     * @param {number} statusCode - HTTP status code
     * @param {string} message - Error message
     * @param {*} errors - Detailed errors (optional)
     */
    error: (res, statusCode = 500, message = 'Error', errors = null) => {
      const response = {
        success: false,
        message
      };
      
      if (errors) {
        response.errors = errors;
      }
      
      return res.status(statusCode).json(response);
    }
  };
  
  module.exports = apiResponse;