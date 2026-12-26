import { PrismaClient } from '@prisma/client';
import { isProd } from './env.js';

// Single Prisma client for the process. Only repositories import it.
export const prisma = new PrismaClient({
  log: isProd ? ['error'] : ['warn', 'error'],
});
