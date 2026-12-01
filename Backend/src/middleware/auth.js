import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { ApiError } from '../utils/apiError.js';

export async function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next();
  }
  const token = header.slice(7).trim();
  if (!token) return next();

  try {
    const decoded = verifyToken(token);
    if (decoded?.sub) {
      const user = await User.findById(decoded.sub);
      if (user) {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid tokens for optional routes
  }
  return next();
}

export async function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return next(new ApiError('Authentication required', 401));
  }
  const token = header.slice(7).trim();
  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return next(new ApiError('User not found', 401));
    }
    req.user = user;
    return next();
  } catch {
    return next(new ApiError('Invalid or expired token', 401));
  }
}
