import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { apiMetricsMiddleware } from './middleware/metrics.js';
import { errorHandler } from './middleware/errorHandler.js';
import { ensureDatabaseConnected } from './config/db.js';
import healthRoutes from './routes/health.routes.js';
import apiRoutes from './routes/index.js';

const app = express();

app.set('trust proxy', 1);

app.use((req, _res, next) => {
  if (req.url === '/src/server.js' || req.url.startsWith('/src/server.js?')) {
    req.url = req.url.replace('/src/server.js', '/');
  } else if (req.url.startsWith('/src/server.js/')) {
    req.url = req.url.slice('/src/server.js'.length);
  }

  if (req.originalUrl === '/src/server.js' || req.originalUrl.startsWith('/src/server.js?')) {
    req.originalUrl = req.originalUrl.replace('/src/server.js', '/');
  } else if (req.originalUrl.startsWith('/src/server.js/')) {
    req.originalUrl = req.originalUrl.slice('/src/server.js'.length);
  }

  next();
});

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.allowedOrigins.includes('*') || env.allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(apiMetricsMiddleware);
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.use(async (_req, _res, next) => {
  try {
    if (process.env.VERCEL) {
      await ensureDatabaseConnected();
    }
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/', healthRoutes);
app.use('/api', apiRoutes);

app.use((req, res) => {
  res.status(404).json({
    timestamp: new Date().toISOString(),
    status: 404,
    message: 'Endpoint not found',
    path: req.originalUrl,
  });
});

app.use(errorHandler);

export default app;