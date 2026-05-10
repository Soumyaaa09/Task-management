// 404 handler — for unmatched routes
export const notFound = (req, res, next) => {
  const error = new Error(`Route not found — ${req.originalUrl}`);
  res.status(404);
  next(error);
};

// Global error handler
export const errorHandler = (err, req, res, next) => {
  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    err.message = 'Resource not found';
    err.statusCode = 404;
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    err.message = `Duplicate value for: ${Object.keys(err.keyValue).join(', ')}`;
    err.statusCode = 409;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    err.message = Object.values(err.errors).map((e) => e.message).join(', ');
    err.statusCode = 400;
  }

  const statusCode = err.statusCode || res.statusCode === 200 ? err.statusCode || 500 : res.statusCode;

  res.status(statusCode).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
