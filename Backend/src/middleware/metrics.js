const requestCounts = new Map();
const errorCounts = new Map();
let totalRequests = 0;
let totalErrors = 0;

function normalizePath(path) {
  return path
    .replace(/\/[a-f0-9]{24}/gi, '/{id}')
    .replace(/\/\d+/g, '/{id}');
}

export function apiMetricsMiddleware(req, res, next) {
  const key = `${req.method} ${normalizePath(req.originalUrl.split('?')[0])}`;

  res.on('finish', () => {
    totalRequests += 1;
    requestCounts.set(key, (requestCounts.get(key) || 0) + 1);
    if (res.statusCode >= 400) {
      totalErrors += 1;
      errorCounts.set(key, (errorCounts.get(key) || 0) + 1);
    }
  });

  next();
}

export function getMetricsSnapshot() {
  return {
    totalRequests,
    totalErrors,
    requestsByEndpoint: Object.fromEntries(requestCounts),
    errorsByEndpoint: Object.fromEntries(errorCounts),
  };
}
