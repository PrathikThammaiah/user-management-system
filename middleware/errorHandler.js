// Centralized error handler. Any controller that calls next(err) ends up here,
// so error responses stay consistent across the whole API.
function errorHandler(err, req, res, next) {
  console.error(err.stack);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error.'
  });
}

module.exports = errorHandler;
