import { prisma } from '../config/prisma.js';

const withService = { service: { select: { slug: true, title: true } } };

// Data access for service requests (public creation and admin management).
export const requestRepository = {
  create(data) {
    return prisma.serviceRequest.create({ data });
  },

  findByReference(reference) {
    return prisma.serviceRequest.findUnique({ where: { reference } });
  },

  listByUser(userId) {
    return prisma.serviceRequest.findMany({
      where: { userId },
      orderBy: [{ createdAt: 'desc' }],
      include: withService,
    });
  },

  findById(id) {
    return prisma.serviceRequest.findUnique({ where: { id }, include: withService });
  },

  list({ where, orderBy, skip, take }) {
    return prisma.serviceRequest.findMany({ where, orderBy, skip, take, include: withService });
  },

  count(where) {
    return prisma.serviceRequest.count({ where });
  },

  updateStatus(id, status) {
    return prisma.serviceRequest.update({ where: { id }, data: { status }, include: withService });
  },

  remove(id) {
    return prisma.serviceRequest.delete({ where: { id } });
  },

  countByStatus() {
    return prisma.serviceRequest.groupBy({ by: ['status'], _count: { _all: true } });
  },

  countSince(date) {
    return prisma.serviceRequest.count({ where: { createdAt: { gte: date } } });
  },

  recent(take) {
    return prisma.serviceRequest.findMany({ orderBy: { createdAt: 'desc' }, take, include: withService });
  },
};
