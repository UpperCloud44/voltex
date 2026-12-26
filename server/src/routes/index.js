import { Router } from 'express';
import { authRouter } from './auth.routes.js';
import { requestRouter } from './request.routes.js';
import { contentRouter } from './content.routes.js';
import { adminRouter } from './admin.routes.js';
import { accountRouter } from './account.routes.js';
import { apiLimiter } from '../middleware/rateLimit.js';

// Versioned API router (mounted at /api/v1).
export const apiRouter = Router();

apiRouter.use(apiLimiter);

apiRouter.get('/', (_req, res) => {
  res.json({ data: { name: 'VOLTEX API', version: 'v1' } });
});

apiRouter.use('/auth', authRouter);
apiRouter.use('/requests', requestRouter);
apiRouter.use('/account', accountRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/', contentRouter);
