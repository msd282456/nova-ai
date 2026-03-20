/**
 * Central Express error handler.
 * Register LAST in server.js: app.use(errorHandler)
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
