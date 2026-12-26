import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('login rate limiting', () => {
  it('blocks brute-force attempts with 429 after the limit is exceeded', async () => {
    // LOGIN_RATE_LIMIT_MAX is 10 in the test environment.
    let last;
    for (let i = 0; i < 11; i += 1) {
      last = await request(app).post('/api/v1/auth/login').send({ email: 'admin@test.local', password: 'bad-password-123' });
    }
    expect(last.status).toBe(429);
    expect(last.body.error.code).toBe('RATE_LIMITED');
  });
});
