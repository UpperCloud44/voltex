import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ConflictError, UnauthorizedError } from '../errors/AppError.js';
import { userRepository } from '../repositories/userRepository.js';
import { toPublicUser } from '../utils/user.js';
import { logger } from '../utils/logger.js';

// Used when the email is unknown, so login takes the same time either way (prevents user enumeration).
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 10);

function issueToken(user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: env.JWT_EXPIRES_IN,
  });
  return { token, tokenType: 'Bearer', expiresIn: env.JWT_EXPIRES_IN, user: toPublicUser(user) };
}

export const authService = {
  // Creates the initial admin from env if it does not exist yet. Safe to call on every startup.
  async bootstrapAdmin() {
    if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
      logger.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set: no administrator account is available');
      return;
    }
    const existing = await userRepository.findByEmail(env.ADMIN_EMAIL);
    if (existing) return;
    const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 12);
    await userRepository.create({ email: env.ADMIN_EMAIL, passwordHash, name: 'Administrator', role: 'ADMIN' });
    logger.info({ email: env.ADMIN_EMAIL }, 'Administrator account created');
  },

  // Public self-registration: always creates a regular USER. Staff roles are assigned by an admin.
  async register({ name, email, password }) {
    if (await userRepository.findByEmail(email)) {
      throw new ConflictError('Пользователь с таким email уже зарегистрирован.');
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await userRepository.create({ email, passwordHash, name, role: 'USER' });
    logger.info({ userId: user.id }, 'User registered');
    return issueToken(user);
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
    if (!user || !ok) {
      throw new UnauthorizedError('Неверный email или пароль.');
    }
    return issueToken(user);
  },
};
