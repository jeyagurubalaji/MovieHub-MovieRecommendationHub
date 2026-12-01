import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || process.env.SERVER_PORT || 8080),
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri:
    process.env.MONGODB_URI ||
    process.env.SPRING_DATA_MONGODB_URI ||
    'mongodb://localhost:27017/movietime',
  jwtSecret:
    process.env.JWT_SECRET ||
    'change-this-to-a-long-random-secret-at-least-256-bits-for-production',
  jwtExpirationMs: Number(process.env.JWT_EXPIRATION_MS || 86400000),
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  tmdbApiKey: process.env.TMDB_API_KEY || '',
  tmdbBaseUrl: process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
  tmdbImageBaseUrl: process.env.TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p',
  aiServiceUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  mail: {
    host: process.env.MAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.MAIL_PORT || 587),
    user: process.env.MAIL_USERNAME || '',
    pass: process.env.MAIL_PASSWORD || '',
    from: process.env.MAIL_FROM || process.env.MAIL_USERNAME || 'no-reply@movietime.app',
  },
  allowedOrigins: (process.env.ALLOWED_ORIGINS || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
};
