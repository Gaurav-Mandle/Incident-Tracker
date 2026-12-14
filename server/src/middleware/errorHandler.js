/**
 * Lightweight operational error class for known HTTP error responses.
 */
class AppError extends Error {
  constructor(statusCode, message, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

/**
 * Centralized Express error-handling middleware.
 * Normalizes Mongoose errors, validation failures, and unexpected exceptions
 * into a consistent JSON response without leaking production stack traces.
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid task ID';
    errors = undefined;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'Internal server error';
  }

  const payload = { message };
  if (Array.isArray(errors) && errors.length > 0) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
}

module.exports = { AppError, errorHandler };
