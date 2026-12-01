import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export function generateToken(userId, email) {
  const expiresInSeconds = Math.floor(env.jwtExpirationMs / 1000);
  return jwt.sign({ email }, env.jwtSecret, {
    subject: String(userId),
    expiresIn: expiresInSeconds,
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret);
}
