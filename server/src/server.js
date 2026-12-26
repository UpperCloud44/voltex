import { createApp } from './app.js';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { authService } from './services/authService.js';
import { prisma } from './config/prisma.js';
import { seedCatalogIfEmpty } from './scripts/seedCatalog.js';

async function start() {
  await authService.bootstrapAdmin();
  if (await seedCatalogIfEmpty()) logger.info('Catalogue was empty: services, projects and reviews were added');

  const app = createApp();
  const server = app.listen(env.PORT, '0.0.0.0', () => {
    logger.info(`VOLTEX API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  // Graceful shutdown (SIGTERM from Docker, SIGINT from terminal).
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, () => {
      logger.info(`${signal} received, shutting down`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    });
  }
}

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
