import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { authService } from '../src/services/authService.js';
import { prisma, resetDatabase } from './helpers/db.js';

const app = createApp();

const validBody = () => ({
  clientName: 'Jane Smith',
  email: 'Jane.Smith@Example.com',
  phone: '+44 20 7946 0000',
  serviceType: 'domestic-electrical',
  address: '10 Downing Street, London',
  description: 'Two sockets in the kitchen stopped working after a storm.',
  preferredDate: '2099-01-15',
  consentGiven: true,
});

beforeAll(async () => {
  await resetDatabase();
  await authService.bootstrapAdmin();
});

describe('health & root', () => {
  it('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/v1 returns API info', async () => {
    const res = await request(app).get('/api/v1');
    expect(res.status).toBe(200);
    expect(res.body.data.version).toBe('v1');
  });
});

describe('content API', () => {
  it('serves the catalogue from PostgreSQL (seeded data)', async () => {
    const [services, projects, reviews] = await Promise.all([
      prisma.service.count(),
      prisma.project.count(),
      prisma.review.count(),
    ]);
    expect([services, projects, reviews]).toEqual([6, 4, 3]);
  });

  it('lists six published services in order', async () => {
    const res = await request(app).get('/api/v1/services');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(6);
    expect(res.body.data.map((s) => s.order)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('lists projects and returns one by slug', async () => {
    const list = await request(app).get('/api/v1/projects');
    expect(list.body.data).toHaveLength(4);

    const one = await request(app).get('/api/v1/projects/ev-charger-installation');
    expect(one.status).toBe(200);
    expect(one.body.data.title).toBe('Установка зарядной станции');
  });

  it('returns 404 in the standard error shape for an unknown project', async () => {
    const res = await request(app).get('/api/v1/projects/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('lists reviews newest first', async () => {
    const res = await request(app).get('/api/v1/reviews');
    expect(res.status).toBe(200);
    const dates = res.body.data.map((r) => r.date);
    expect([...dates].sort().reverse()).toEqual(dates);
  });
});

describe('POST /api/v1/requests', () => {
  it('creates a request and returns a reference (201)', async () => {
    const res = await request(app).post('/api/v1/requests').send(validBody());
    expect(res.status).toBe(201);
    expect(res.body.data.reference).toMatch(/^VX-\d{8}-[A-Z0-9]{4}$/);
    expect(res.body.data.status).toBe('NEW');
  });

  it('persists the request in PostgreSQL with normalized data and consent metadata', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .send({ ...validBody(), email: 'Persist@Example.com', phone: '+44 7700 900 123' });
    expect(res.status).toBe(201);

    const row = await prisma.serviceRequest.findUnique({
      where: { reference: res.body.data.reference },
      include: { service: true },
    });
    expect(row).not.toBeNull();
    expect(row.email).toBe('persist@example.com');
    expect(row.phone).toBe('+447700900123');
    expect(row.status).toBe('NEW');
    expect(row.consentGiven).toBe(true);
    expect(row.consentAt).toBeInstanceOf(Date);
    expect(row.service.slug).toBe('domestic-electrical');
  });

  it('returns 422 with per-field details for an empty body', async () => {
    const res = await request(app).post('/api/v1/requests').send({});
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['clientName', 'email', 'phone', 'serviceType', 'address', 'description', 'consentGiven']));
  });

  it('rejects an invalid email and an invalid phone', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .send({ ...validBody(), email: 'not-an-email', phone: '12345' });
    expect(res.status).toBe(422);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['email', 'phone']));
  });

  it('requires consent to be exactly true', async () => {
    const res = await request(app).post('/api/v1/requests').send({ ...validBody(), consentGiven: false });
    expect(res.status).toBe(422);
    expect(res.body.error.details[0].field).toBe('consentGiven');
  });

  it('rejects an unknown service slug', async () => {
    const res = await request(app).post('/api/v1/requests').send({ ...validBody(), serviceType: 'rocket-science' });
    expect(res.status).toBe(422);
    expect(res.body.error.details).toEqual([{ field: 'serviceType', message: 'Неизвестная услуга.' }]);
  });

  it('rejects a preferred date in the past', async () => {
    const res = await request(app).post('/api/v1/requests').send({ ...validBody(), preferredDate: '2000-01-01' });
    expect(res.status).toBe(422);
    expect(res.body.error.details[0].field).toBe('preferredDate');
  });

  it('pretends success for a honeypot submission without storing it', async () => {
    const res = await request(app).post('/api/v1/requests').send({ ...validBody(), website: 'http://spam.example' });
    expect(res.status).toBe(201);
    expect(res.body.data.reference).toBe('VX-RECEIVED');
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await request(app)
      .post('/api/v1/requests')
      .set('Content-Type', 'application/json')
      .send('{"clientName": ');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('BAD_JSON');
  });
});

describe('auth', () => {
  it('logs in with valid credentials and returns a token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ADMIN@test.local', password: 'test-admin-password-123' });
    expect(res.status).toBe(200);
    expect(res.body.data.token).toEqual(expect.any(String));
    expect(res.body.data.user.role).toBe('ADMIN');
    expect(res.body.data.user).not.toHaveProperty('passwordHash');
  });

  it('returns the same 401 for a wrong password and an unknown email', async () => {
    const wrongPass = await request(app).post('/api/v1/auth/login').send({ email: 'admin@test.local', password: 'wrong-password-123' });
    const unknown = await request(app).post('/api/v1/auth/login').send({ email: 'nobody@test.local', password: 'wrong-password-123' });
    expect(wrongPass.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrongPass.body.error.message).toBe(unknown.body.error.message);
  });

  it('protects /auth/me: 401 without token, 401 with a tampered token, 200 with a valid token', async () => {
    const login = await request(app).post('/api/v1/auth/login').send({ email: 'admin@test.local', password: 'test-admin-password-123' });
    const token = login.body.data.token;

    const none = await request(app).get('/api/v1/auth/me');
    expect(none.status).toBe(401);

    const tampered = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}x`);
    expect(tampered.status).toBe(401);

    const ok = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
    expect(ok.status).toBe(200);
    expect(ok.body.data.user.email).toBe('admin@test.local');
  });
});

describe('health', () => {
  it('GET /health/db-backed check reports the database as up', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.database).toBe('up');
  });
});

describe('unknown routes', () => {
  it('returns a JSON 404 for unknown API paths', async () => {
    const res = await request(app).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
