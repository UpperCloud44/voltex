import { Router } from 'express';
import { accountController } from '../controllers/accountController.js';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Any signed-in user (role USER, MODERATOR or ADMIN) can read their own requests.
export const accountRouter = Router();
accountRouter.use(authenticate);
accountRouter.get('/requests', asyncHandler(accountController.myRequests));
