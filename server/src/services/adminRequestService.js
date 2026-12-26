import { NotFoundError } from '../errors/AppError.js';
import { requestRepository } from '../repositories/requestRepository.js';
import { normalizePhone } from '../utils/phone.js';
import { paginationMeta } from '../utils/pagination.js';

// Admin operations on service requests: search, filters, sorting, pagination, status and deletion.
export const adminRequestService = {
  async list(query) {
    const { page, pageSize, sort, order, status, serviceSlug, q } = query;

    const where = {
      ...(status ? { status } : {}),
      ...(serviceSlug ? { service: { slug: serviceSlug } } : {}),
      ...(q
        ? {
            OR: [
              { clientName: { contains: q, mode: 'insensitive' } },
              { email: { contains: q.toLowerCase() } },
              { phone: { contains: normalizePhone(q) } },
              { reference: { contains: q.toUpperCase() } },
              { address: { contains: q, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      requestRepository.list({
        where,
        orderBy: [{ [sort]: order }, { id: 'asc' }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      requestRepository.count(where),
    ]);

    return { items, meta: paginationMeta({ page, pageSize, total }) };
  },

  async get(id) {
    const request = await requestRepository.findById(id);
    if (!request) throw new NotFoundError('Заявка не найдена');
    return request;
  },

  updateStatus(id, status) {
    return requestRepository.updateStatus(id, status);
  },

  async remove(id) {
    await this.get(id);
    await requestRepository.remove(id);
    return { id, deleted: true };
  },
};
