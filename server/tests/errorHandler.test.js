import { describe, expect, it } from 'vitest';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { ValidationError } from '../src/errors/AppError.js';

// Minimal fake Express response that records the status and JSON body.
function fakeRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

const req = { id: 'test-req' };

describe('errorHandler', () => {
  it('hides internal error details from the client', () => {
    const res = fakeRes();
    errorHandler(new Error('SELECT * FROM users WHERE password = "secret"'), req, res, () => {});
    expect(res.statusCode).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL_ERROR');
    expect(res.body.error.message).toBe('Внутренняя ошибка сервера');
    expect(JSON.stringify(res.body)).not.toMatch(/secret|SELECT/);
  });

  it('maps a Prisma connection failure to 503 without leaking the connection string', () => {
    const err = new Error("Can't reach database server at `localhost:5432`");
    err.name = 'PrismaClientInitializationError';
    const res = fakeRes();
    errorHandler(err, req, res, () => {});
    expect(res.statusCode).toBe(503);
    expect(res.body.error.code).toBe('SERVICE_UNAVAILABLE');
    expect(JSON.stringify(res.body)).not.toMatch(/localhost|5432/);
  });

  it('passes operational errors through with their status, code and details', () => {
    const res = fakeRes();
    errorHandler(new ValidationError([{ field: 'email', message: 'bad' }]), req, res, () => {});
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.statusCode).toBe(422);
    expect(res.body.error.details).toEqual([{ field: 'email', message: 'bad' }]);
  });
});
