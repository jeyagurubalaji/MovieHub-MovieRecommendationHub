import { OAuth2Client } from 'google-auth-library';
import { env } from '../config/env.js';
import { ApiError } from './apiError.js';

const client = new OAuth2Client(env.googleClientId);

export async function verifyGoogleIdToken(idToken) {
  if (!idToken) {
    throw new ApiError('Google ID token is required', 400);
  }
  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: env.googleClientId,
    });
    const payload = ticket.getPayload();
    if (!payload) {
      throw new ApiError('Invalid Google ID token', 401);
    }
    return payload;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError('Unable to verify Google ID token', 401);
  }
}
