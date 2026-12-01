import { Router } from 'express';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'UP', service: 'MovieTime-Backend' });
});

router.get('/actuator/health', (_req, res) => {
  res.json({ status: 'UP' });
});

export default router;
