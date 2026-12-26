// Run with: npm run db:seed (also executed by `prisma db seed`).
import { prisma } from '../config/prisma.js';
import { seedCatalog } from './seedCatalog.js';
import { authService } from '../services/authService.js';
import { logger } from '../utils/logger.js';

try {
  await seedCatalog();
  await authService.bootstrapAdmin();
  logger.info('Database seeded');
} catch (err) {
  logger.error({ err }, 'Seeding failed');
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
