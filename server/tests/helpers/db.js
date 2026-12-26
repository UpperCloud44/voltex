import { prisma } from '../../src/config/prisma.js';
import { seedCatalog } from '../../src/scripts/seedCatalog.js';

// Resets all tables to a known state: empty requests and users, seeded catalogue.
export async function resetDatabase() {
  await prisma.$executeRawUnsafe(
    'TRUNCATE TABLE service_requests, services, projects, reviews, users RESTART IDENTITY CASCADE'
  );
  await seedCatalog();
}

export { prisma };

// Creates a request row directly (bypasses the public endpoint and its rate limit).
export async function createRequestRow(overrides = {}) {
  const service = await prisma.service.findUnique({ where: { slug: overrides.serviceSlug ?? 'domestic-electrical' } });
  return prisma.serviceRequest.create({
    data: {
      reference: overrides.reference ?? `VX-20260101-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, 'X')}`,
      clientName: overrides.clientName ?? 'Test Client',
      email: overrides.email ?? 'client@example.com',
      phone: overrides.phone ?? '02079460000',
      serviceId: service.id,
      address: overrides.address ?? '1 Test Street, London',
      description: overrides.description ?? 'Test description for the request.',
      preferredDate: overrides.preferredDate ?? null,
      consentGiven: true,
      consentAt: new Date(),
      status: overrides.status ?? 'NEW',
      createdAt: overrides.createdAt ?? new Date(),
    },
  });
}
