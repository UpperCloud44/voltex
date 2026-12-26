import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { authService } from '../src/services/authService.js';
import { prisma, resetDatabase } from './helpers/db.js';

const app = createApp();
const api = '/api/v1';
let adminToken;

async function registerUser(email) {
  const res = await request(app).post(`${api}/auth/register`).send({ name: 'Иван Петров', email, password: 'strong-pass-123' });
  return res.body.data;
}

beforeAll(async () => {
  await resetDatabase();
  await authService.bootstrapAdmin();
  const res = await request(app).post(`${api}/auth/login`).send({ email: 'admin@test.local', password: 'test-admin-password-123' });
  adminToken = res.body.data.token;
});

describe('registration', () => {
  it('creates a regular USER and returns a token', async () => {
    const data = await registerUser('client@test.local');
    expect(data.user.role).toBe('USER');
    expect(data.token).toBeTruthy();
  });

  it('rejects a duplicate email with 409', async () => {
    await registerUser('dupe@test.local');
    const res = await request(app).post(`${api}/auth/register`).send({ name: 'Иван Петров', email: 'dupe@test.local', password: 'strong-pass-123' });
    expect(res.status).toBe(409);
  });

  it('does not let a visitor choose a role', async () => {
    const res = await request(app)
      .post(`${api}/auth/register`)
      .send({ name: 'Хакер', email: 'hacker@test.local', password: 'strong-pass-123', role: 'ADMIN' });
    expect(res.status).toBe(201);
    expect(res.body.data.user.role).toBe('USER');
  });

  it('validates the password length', async () => {
    const res = await request(app).post(`${api}/auth/register`).send({ name: 'Иван', email: 'short@test.local', password: '123' });
    expect(res.status).toBe(422);
  });
});

describe('role-based access', () => {
  it('forbids a regular user from the admin area (403)', async () => {
    const { token } = await registerUser('plain@test.local');
    const res = await request(app).get(`${api}/admin/requests`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('lets an administrator create a moderator who can read requests but not manage services', async () => {
    const created = await request(app)
      .post(`${api}/admin/users`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Мария Модератор', email: 'mod@test.local', password: 'moderator-pass-1', role: 'MODERATOR' });
    expect(created.status).toBe(201);

    const login = await request(app).post(`${api}/auth/login`).send({ email: 'mod@test.local', password: 'moderator-pass-1' });
    const modToken = login.body.data.token;

    const requests = await request(app).get(`${api}/admin/requests`).set('Authorization', `Bearer ${modToken}`);
    expect(requests.status).toBe(200);

    const services = await request(app).get(`${api}/admin/services`).set('Authorization', `Bearer ${modToken}`);
    expect(services.status).toBe(403);

    const users = await request(app).get(`${api}/admin/users`).set('Authorization', `Bearer ${modToken}`);
    expect(users.status).toBe(403);
  });

  it('lets an administrator change a role, but not their own', async () => {
    const user = await prisma.user.findUnique({ where: { email: 'client@test.local' } });
    const ok = await request(app)
      .patch(`${api}/admin/users/${user.id}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'MODERATOR' });
    expect(ok.status).toBe(200);
    expect(ok.body.data.role).toBe('MODERATOR');

    const admin = await prisma.user.findUnique({ where: { email: 'admin@test.local' } });
    const self = await request(app)
      .patch(`${api}/admin/users/${admin.id}/role`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'USER' });
    expect(self.status).toBe(403);
  });
});

describe('personal area', () => {
  it('shows a user only their own requests, linked by userId', async () => {
    const { token } = await registerUser('owner@test.local');
    const service = await prisma.service.findFirst({ where: { isPublished: true } });
    const create = await request(app)
      .post(`${api}/requests`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        clientName: 'Иван Петров',
        email: 'owner@test.local',
        phone: '+79991234567',
        serviceType: service.slug,
        address: 'ул. Тверская, 1, Москва',
        description: 'Нужна замена электрощита в квартире.',
        consentGiven: true,
      });
    expect(create.status).toBe(201);

    const mine = await request(app).get(`${api}/account/requests`).set('Authorization', `Bearer ${token}`);
    expect(mine.status).toBe(200);
    expect(mine.body.data.map((r) => r.reference)).toContain(create.body.data.reference);

    const other = await registerUser('someone@test.local');
    const theirs = await request(app).get(`${api}/account/requests`).set('Authorization', `Bearer ${other.token}`);
    expect(theirs.body.data.map((r) => r.reference)).not.toContain(create.body.data.reference);
  });

  it('requires a token for the personal area', async () => {
    const res = await request(app).get(`${api}/account/requests`);
    expect(res.status).toBe(401);
  });
});
