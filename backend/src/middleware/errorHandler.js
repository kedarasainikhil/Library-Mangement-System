// Centralized error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('❌ Server Error:', err);

  // MySQL Duplicate entry error (code 1062 / ER_DUP_ENTRY)
  if (err.code === 'ER_DUP_ENTRY' || err.errno === 1062) {
    return res.status(409).json({
      success: false,
      message: 'A record with this information already exists (duplicate email, ISBN, or code).',
      error: err.message,
    });
  }

  // MySQL Foreign Key constraint failure
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.errno === 1451) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete or update this record because it has active references in other tables (e.g., active book issues).',
      error: err.message,
    });
  }

  // General server error
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'An internal server error occurred. Please try again later.',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

// 404 Route Not Found handler
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found at endpoint: ${req.method} ${req.originalUrl}`,
  });
};

module.exports = {
  errorHandler,
  notFoundHandler,
};
