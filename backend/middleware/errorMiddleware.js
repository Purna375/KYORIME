/**
 * Custom error handler middleware
 */
const errorHandler = (err, req, res, next) => {
    // Default to 500 server error if status code not set
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    
    // Log the error for debugging
    console.error(`Error: ${err.message}`.red);
    console.error(err.stack);
    
    // Send the error response
    res.status(statusCode).json({
      success: false,
      message: err.message,
      stack: process.env.NODE_ENV === 'production' ? null : err.stack
    });
  };
  
  module.exports = { errorHandler };