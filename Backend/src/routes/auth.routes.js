import { Router } from 'express';
import { authService } from '../services/authService.js';
import { asyncHandler } from '../utils/apiError.js';

const router = Router();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const result = await authService.register(req.body);
    res.status(201).json(result);
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const result = await authService.login(req.body);
    res.json(result);
  })
);

router.post(
  '/google',
  asyncHandler(async (req, res) => {
    const result = await authService.loginWithGoogle(req.body);
    res.json(result);
  })
);

router.post(
  '/forgot-password',
  asyncHandler(async (req, res) => {
    await authService.forgotPassword(req.body);
    res.json({ message: 'If that email is registered, an OTP has been sent.' });
  })
);

router.post(
  '/reset-password',
  asyncHandler(async (req, res) => {
    await authService.resetPassword(req.body);
    res.json({ message: 'Password has been reset successfully.' });
  })
);

export default router;
