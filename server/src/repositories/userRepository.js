import { prisma } from '../config/prisma.js';

// Data access for users. Services never touch Prisma directly.
export const userRepository = {
  create({ email, passwordHash, name, role }) {
    return prisma.user.create({
      data: { email: email.toLowerCase(), passwordHash, name, role },
    });
  },

  findById(id) {
    return prisma.user.findUnique({ where: { id } });
  },

  findByEmail(email) {
    return prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  },

  list({ skip, take }) {
    return prisma.user.findMany({
      skip,
      take,
      orderBy: [{ createdAt: 'desc' }],
      select: { id: true, email: true, name: true, role: true, createdAt: true },
    });
  },

  count() {
    return prisma.user.count();
  },

  updateRole(id, role) {
    return prisma.user.update({ where: { id }, data: { role } });
  },
};
