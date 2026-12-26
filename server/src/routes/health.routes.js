import { Router } from 'express';
import { prisma } from '../config/prisma.js';

export const healthRouter = Router();

// Liveness + database readiness. Used by Docker healthchecks.
healthRouter.get('/', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ status: 'ok', database: 'up', uptime: process.uptime() });
  } catch {
    res.status(503).json({ status: 'error', database: 'down' });
  }
});
