import { describe, expect, it } from 'vitest';
import { requireRole } from '../src/middleware/auth.js';
import { ForbiddenError, UnauthorizedError } from '../src/errors/AppError.js';

function run(middleware, req) {
  return new Promise((resolve) => middleware(req, {}, (err) => resolve(err)));
}

describe('requireRole', () => {
  it('passes an admin through', async () => {
    const err = await run(requireRole('ADMIN'), { user: { role: 'ADMIN' } });
    expect(err).toBeUndefined();
  });

  it('rejects a user without the required role with 403', async () => {
    const err = await run(requireRole('ADMIN'), { user: { role: 'EDITOR' } });
    expect(err).toBeInstanceOf(ForbiddenError);
    expect(err.status).toBe(403);
  });

  it('rejects an anonymous request with 401', async () => {
    const err = await run(requireRole('ADMIN'), {});
    expect(err).toBeInstanceOf(UnauthorizedError);
    expect(err.status).toBe(401);
  });
});
