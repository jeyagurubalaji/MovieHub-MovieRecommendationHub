export function errorHandler(err, _req, res, _next) {
  const status = err.status || err.statusCode || 500;
  const payload = {
    timestamp: new Date().toISOString(),
    status,
    message: status >= 500 && !err.status ? 'Something went wrong. Please try again.' : err.message,
  };
  if (err.details) {
    payload.details = err.details;
  }
  if (status >= 500) {
    console.error('[Error]', err);
  }
  res.status(status).json(payload);
}
