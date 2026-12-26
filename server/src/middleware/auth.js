import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError.js';
import { userRepository } from '../repositories/userRepository.js';
import { toPublicUser } from '../utils/user.js';

// Verifies the Bearer token and loads the CURRENT user from the database.
// The role is taken from the DB, not from the token, so revoked or downgraded users lose access immediately.
export async function authenticate(req, _res, next) {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedError();

    let payload;
    try {
      payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    } catch {
      throw new UnauthorizedError('Сессия недействительна или истекла. Войдите снова.');
    }

    const user = await userRepository.findById(payload.sub);
    if (!user) throw new UnauthorizedError('Сессия недействительна или истекла. Войдите снова.');

    req.user = toPublicUser(user);
    return next();
  } catch (err) {
    return next(err);
  }
}

// For public endpoints: attaches req.user when a valid token is sent, otherwise continues anonymously.
export async function optionalAuthenticate(req, _res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return next();
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
    const user = await userRepository.findById(payload.sub);
    if (user) req.user = toPublicUser(user);
  } catch {
    // An invalid token must not block an anonymous request.
  }
  return next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(new UnauthorizedError());
    if (!roles.includes(req.user.role)) return next(new ForbiddenError());
    return next();
  };
}
