import { Router } from 'express';
import { requestController } from '../controllers/requestController.js';
import { requestLimiter } from '../middleware/rateLimit.js';
import { validate } from '../middleware/validate.js';
import { createRequestSchema } from '../validators/requestSchemas.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { optionalAuthenticate } from '../middleware/auth.js';

export const requestRouter = Router();

// Public endpoint: rate-limited, then validated, then handled.
requestRouter.post('/', requestLimiter, optionalAuthenticate, validate(createRequestSchema), asyncHandler(requestController.create));
