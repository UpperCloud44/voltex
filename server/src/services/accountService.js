import { requestRepository } from '../repositories/requestRepository.js';

// Personal area: a user sees only their own requests and their statuses.
export const accountService = {
  async listMyRequests(userId) {
    const items = await requestRepository.listByUser(userId);
    return items.map((r) => ({
      reference: r.reference,
      serviceTitle: r.service.title,
      status: r.status,
      address: r.address,
      preferredDate: r.preferredDate,
      createdAt: r.createdAt,
    }));
  },
};
