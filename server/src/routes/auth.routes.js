import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { loginLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../validators/authSchemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const authRouter = Router();

authRouter.post('/login', loginLimiter, validate(loginSchema), asyncHandler(authController.login));
authRouter.post('/register', loginLimiter, validate(registerSchema), asyncHandler(authController.register));
authRouter.get('/me', authenticate, asyncHandler(authController.me));
