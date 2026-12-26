import { contentRepository } from '../repositories/contentRepository.js';
import { requestRepository } from '../repositories/requestRepository.js';

const STATUSES = ['NEW', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
const DAY = 24 * 60 * 60 * 1000;

// Dashboard figures for the admin home page.
export const statsService = {
  async dashboard() {
    const now = Date.now();
    const [byStatus, last7, last30, catalogue, recent] = await Promise.all([
      requestRepository.countByStatus(),
      requestRepository.countSince(new Date(now - 7 * DAY)),
      requestRepository.countSince(new Date(now - 30 * DAY)),
      contentRepository.countCatalogue(),
      requestRepository.recent(5),
    ]);

    const statusCounts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    for (const row of byStatus) statusCounts[row.status] = row._count._all;
    const total = Object.values(statusCounts).reduce((a, b) => a + b, 0);

    return {
      requests: { total, last7Days: last7, last30Days: last30, byStatus: statusCounts },
      catalogue,
      recentRequests: recent.map((r) => ({
        id: r.id,
        reference: r.reference,
        clientName: r.clientName,
        status: r.status,
        createdAt: r.createdAt,
        service: r.service,
      })),
    };
  },
};
