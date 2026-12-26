import bcrypt from 'bcryptjs';
import { ForbiddenError, NotFoundError, ConflictError } from '../errors/AppError.js';
import { userRepository } from '../repositories/userRepository.js';
import { toPublicUser } from '../utils/user.js';
import { paginationMeta } from '../utils/pagination.js';

// Admin operations on users: list, create staff accounts, change roles.
export const adminUserService = {
  async list({ page, pageSize }) {
    const [items, total] = await Promise.all([
      userRepository.list({ skip: (page - 1) * pageSize, take: pageSize }),
      userRepository.count(),
    ]);
    return { items: items.map(toPublicUser), meta: paginationMeta({ page, pageSize, total }) };
  },

  async createStaff(input) {
    if (await userRepository.findByEmail(input.email)) {
      throw new ConflictError('Пользователь с таким email уже существует.');
    }
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await userRepository.create({ ...input, passwordHash });
    return toPublicUser(user);
  },

  async changeRole(actor, id, role) {
    if (actor.id === id) throw new ForbiddenError('Нельзя изменить собственную роль.');
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('Пользователь не найден.');
    return toPublicUser(await userRepository.updateRole(id, role));
  },
};
