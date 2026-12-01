import { Router } from 'express';

const router = Router();

const healthHandler = (_req, res) => {
  res.json({ status: 'UP', service: 'MovieTime-Backend' });
};

const actuatorHandler = (_req, res) => {
  res.json({ status: 'UP' });
};

router.get('/health', healthHandler);
router.get('/api/health', healthHandler);
router.get('/actuator/health', actuatorHandler);

router.use((req, res, next) => {
  const target = req.originalUrl || req.url || '';
  if (target === '/health' || target.startsWith('/health?') || target === '/api/health') {
    return healthHandler(req, res);
  }
  if (target === '/actuator/health' || target.startsWith('/actuator/health?')) {
    return actuatorHandler(req, res);
  }
  return next();
});

export default router;