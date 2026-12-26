import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { TooManyRequestsError } from '../errors/AppError.js';

// Forward to the centralized error handler so the 429 response has the standard shape.
const handler = (_req, _res, next) => next(new TooManyRequestsError());

const base = {
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler,
};

// General limit for the whole API.
export const apiLimiter = rateLimit({ ...base, limit: env.RATE_LIMIT_MAX });

// Brute-force protection for the admin login.
export const loginLimiter = rateLimit({
  ...base,
  limit: env.LOGIN_RATE_LIMIT_MAX,
  message: undefined,
});

// Spam protection for the public quote form.
export const requestLimiter = rateLimit({ ...base, limit: env.REQUEST_RATE_LIMIT_MAX });
