import request from 'supertest';
import fs from 'node:fs/promises';
import path from 'node:path';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { authService } from '../src/services/authService.js';
import { uploadDir } from '../src/services/uploadService.js';
import { prisma, resetDatabase, createRequestRow } from './helpers/db.js';

const app = createApp();
let token;
const auth = () => ({ Authorization: `Bearer ${token}` });
const createdUploads = [];

// Smallest valid PNG: the signature plus padding. Enough for magic-byte validation.
const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(64, 1)]);

beforeAll(async () => {
  await resetDatabase();
  await authService.bootstrapAdmin();
  const res = await request(app).post('/api/v1/auth/login').send({ email: 'admin@test.local', password: 'test-admin-password-123' });
  token = res.body.data.token;
});

afterAll(async () => {
  for (const f of createdUploads) await fs.rm(path.join(uploadDir, f), { force: true });
});

describe('admin access control', () => {
  it('rejects every admin route without a token (401)', async () => {
    const routes = [
      ['get', '/api/v1/admin/requests'],
      ['get', '/api/v1/admin/stats'],
      ['get', '/api/v1/admin/services'],
      ['post', '/api/v1/admin/projects'],
    ];
    for (const [method, url] of routes) {
      const res = await request(app)[method](url);
      expect(res.status, `${method} ${url}`).toBe(401);
    }
  });

  it('rejects a forged token (401)', async () => {
    const res = await request(app).get('/api/v1/admin/requests').set('Authorization', 'Bearer abc.def.ghi');
    expect(res.status).toBe(401);
  });
});

describe('admin requests', () => {
  beforeAll(async () => {
    await createRequestRow({ clientName: 'Alice Walker', email: 'alice@example.com', reference: 'VX-20260301-AAAA', status: 'NEW', serviceSlug: 'ev-charger-installation' });
    await createRequestRow({ clientName: 'Bob Stone', email: 'bob@example.com', reference: 'VX-20260302-BBBB', status: 'COMPLETED' });
    await createRequestRow({ clientName: 'Carol Dane', email: 'carol@example.com', reference: 'VX-20260303-CCCC', status: 'NEW', phone: '07700900123' });
  });

  it('lists with pagination meta', async () => {
    const res = await request(app).get('/api/v1/admin/requests?pageSize=2&page=1').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta).toEqual({ page: 1, pageSize: 2, total: 3, totalPages: 2 });
    expect(res.body.data[0].service).toEqual(expect.objectContaining({ slug: expect.any(String), title: expect.any(String) }));
  });

  it('filters by status', async () => {
    const res = await request(app).get('/api/v1/admin/requests?status=COMPLETED').set(auth());
    expect(res.body.data.map((r) => r.reference)).toEqual(['VX-20260302-BBBB']);
  });

  it('filters by service slug', async () => {
    const res = await request(app).get('/api/v1/admin/requests?serviceSlug=ev-charger-installation').set(auth());
    expect(res.body.data.map((r) => r.reference)).toEqual(['VX-20260301-AAAA']);
  });

  it('searches by name, email, reference and normalized phone', async () => {
    const byName = await request(app).get('/api/v1/admin/requests?q=alice').set(auth());
    expect(byName.body.data).toHaveLength(1);

    const byEmail = await request(app).get('/api/v1/admin/requests?q=bob@example').set(auth());
    expect(byEmail.body.data[0].clientName).toBe('Bob Stone');

    const byRef = await request(app).get('/api/v1/admin/requests?q=vx-20260303').set(auth());
    expect(byRef.body.data[0].clientName).toBe('Carol Dane');

    const byPhone = await request(app).get('/api/v1/admin/requests?q=07700%20900%20123').set(auth());
    expect(byPhone.body.data[0].clientName).toBe('Carol Dane');
  });

  it('sorts ascending by name', async () => {
    const res = await request(app).get('/api/v1/admin/requests?sort=clientName&order=asc').set(auth());
    expect(res.body.data.map((r) => r.clientName)).toEqual(['Alice Walker', 'Bob Stone', 'Carol Dane']);
  });

  it('rejects unknown sort fields and bad filters (422)', async () => {
    const badSort = await request(app).get('/api/v1/admin/requests?sort=passwordHash').set(auth());
    expect(badSort.status).toBe(422);
    const badStatus = await request(app).get('/api/v1/admin/requests?status=LOST').set(auth());
    expect(badStatus.status).toBe(422);
  });

  it('gets one request with details and 404s for an unknown id', async () => {
    const list = await request(app).get('/api/v1/admin/requests?q=alice').set(auth());
    const id = list.body.data[0].id;
    const one = await request(app).get(`/api/v1/admin/requests/${id}`).set(auth());
    expect(one.status).toBe(200);
    expect(one.body.data.email).toBe('alice@example.com');

    const missing = await request(app).get('/api/v1/admin/requests/00000000-0000-4000-8000-000000000000').set(auth());
    expect(missing.status).toBe(404);
    const invalid = await request(app).get('/api/v1/admin/requests/not-a-uuid').set(auth());
    expect(invalid.status).toBe(422);
  });

  it('changes status and rejects unknown statuses', async () => {
    const list = await request(app).get('/api/v1/admin/requests?q=carol').set(auth());
    const id = list.body.data[0].id;

    const ok = await request(app).patch(`/api/v1/admin/requests/${id}/status`).set(auth()).send({ status: 'IN_PROGRESS' });
    expect(ok.status).toBe(200);
    expect(ok.body.data.status).toBe('IN_PROGRESS');

    const bad = await request(app).patch(`/api/v1/admin/requests/${id}/status`).set(auth()).send({ status: 'DONE' });
    expect(bad.status).toBe(422);
  });

  it('deletes a request, then reports it as not found', async () => {
    const row = await createRequestRow({ clientName: 'To Delete', reference: 'VX-20260304-DDDD' });
    const del = await request(app).delete(`/api/v1/admin/requests/${row.id}`).set(auth());
    expect(del.status).toBe(200);
    expect(await prisma.serviceRequest.findUnique({ where: { id: row.id } })).toBeNull();
    const again = await request(app).delete(`/api/v1/admin/requests/${row.id}`).set(auth());
    expect(again.status).toBe(404);
  });
});

describe('admin dashboard', () => {
  it('returns counts by status, recent requests and catalogue totals', async () => {
    const res = await request(app).get('/api/v1/admin/stats').set(auth());
    expect(res.status).toBe(200);
    const { requests, catalogue, recentRequests } = res.body.data;
    expect(requests.total).toBeGreaterThanOrEqual(3);
    expect(Object.keys(requests.byStatus)).toEqual(['NEW', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']);
    expect(requests.total).toBe(Object.values(requests.byStatus).reduce((a, b) => a + b, 0));
    expect(catalogue).toEqual(expect.objectContaining({ services: 6, projects: 4, reviews: 3 }));
    expect(recentRequests.length).toBeLessThanOrEqual(5);
  });
});

describe('services CRUD', () => {
  let id;

  it('creates a service with a slug derived from the title', async () => {
    const res = await request(app).post('/api/v1/admin/services').set(auth()).send({
      title: 'Smart Lighting & Controls',
      icon: 'bolt',
      short: 'Automated lighting for homes.',
      description: 'Smart switches, dimmers and scene control installed and configured on site.',
      order: 10,
    });
    expect(res.status).toBe(201);
    expect(res.body.data.slug).toBe('smart-lighting-and-controls');
    id = res.body.data.id;
  });

  it('accepts an empty optional slug sent as null (generated from the title; kept on update)', async () => {
    const created = await request(app).post('/api/v1/admin/services').set(auth()).send({
      title: 'Null Slug Check',
      slug: null,
      icon: 'plug',
      short: 'Empty slug field from the form.',
      description: 'The admin form sends null for an empty optional slug.',
      order: 0,
    });
    expect(created.status).toBe(201);
    expect(created.body.data.slug).toBe('null-slug-check');
    const updated = await request(app)
      .put(`/api/v1/admin/services/${created.body.data.id}`)
      .set(auth())
      .send({ title: 'Null Slug Check 2', slug: null });
    expect(updated.status).toBe(200);
    expect(updated.body.data.slug).toBe('null-slug-check');
    await request(app).delete(`/api/v1/admin/services/${created.body.data.id}`).set(auth());
  });

  it('rejects a duplicate slug with 409', async () => {
    const res = await request(app).post('/api/v1/admin/services').set(auth()).send({
      title: 'Domestic Electrical',
      slug: 'domestic-electrical',
      icon: 'home',
      short: 'Duplicate of an existing service.',
      description: 'This should be rejected because the slug is taken already.',
    });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('validates input and rejects an unknown icon (422)', async () => {
    const res = await request(app).post('/api/v1/admin/services').set(auth()).send({ title: 'X', icon: 'rocket', short: 'x', description: 'short' });
    expect(res.status).toBe(422);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'icon', 'short', 'description']));
  });

  it('updates a service partially without resetting other fields', async () => {
    const res = await request(app).put(`/api/v1/admin/services/${id}`).set(auth()).send({ short: 'Updated short text.' });
    expect(res.status).toBe(200);
    expect(res.body.data.short).toBe('Updated short text.');
    expect(res.body.data.order).toBe(10);
  });

  it('refuses to delete a service that has requests (409), and deletes an unused one', async () => {
    const svc = await prisma.service.findUnique({ where: { slug: 'domestic-electrical' } });
    const blocked = await request(app).delete(`/api/v1/admin/services/${svc.id}`).set(auth());
    expect(blocked.status).toBe(409);

    const ok = await request(app).delete(`/api/v1/admin/services/${id}`).set(auth());
    expect(ok.status).toBe(200);
  });
});

describe('projects and reviews CRUD', () => {
  it('creates, updates and deletes a project using uploaded image paths', async () => {
    const created = await request(app).post('/api/v1/admin/projects').set(auth()).send({
      title: 'Garage Workshop Lighting',
      category: 'Commercial',
      location: 'Leeds',
      description: 'High-bay LED lighting and sub-circuits for a workshop.',
      image: '/images/projects/commercial-installation.jpg',
      completedAt: '2026-06-01',
    });
    expect(created.status).toBe(201);
    expect(created.body.data.slug).toBe('garage-workshop-lighting');

    const id = created.body.data.id;
    const updated = await request(app).put(`/api/v1/admin/projects/${id}`).set(auth()).send({ location: 'York' });
    expect(updated.body.data.location).toBe('York');

    const del = await request(app).delete(`/api/v1/admin/projects/${id}`).set(auth());
    expect(del.status).toBe(200);
  });

  it('rejects project images outside the upload/images folders (422)', async () => {
    const res = await request(app).post('/api/v1/admin/projects').set(auth()).send({
      title: 'Bad Image',
      category: 'Domestic',
      location: 'Leeds',
      description: 'Trying to point the image at a remote file.',
      image: 'https://evil.example/x.jpg',
    });
    expect(res.status).toBe(422);
    expect(res.body.error.details[0].field).toBe('image');
  });

  it('creates, lists, updates and deletes a review', async () => {
    const created = await request(app).post('/api/v1/admin/reviews').set(auth()).send({
      authorName: 'Tom H.',
      city: 'Oxford',
      rating: 4,
      text: 'Quick, tidy and fairly priced. Would use again.',
      publishedOn: '2026-07-15',
    });
    expect(created.status).toBe(201);
    const id = created.body.data.id;

    const list = await request(app).get('/api/v1/admin/reviews').set(auth());
    expect(list.body.data.some((r) => r.id === id)).toBe(true);

    const updated = await request(app).put(`/api/v1/admin/reviews/${id}`).set(auth()).send({ isPublished: false });
    expect(updated.body.data.isPublished).toBe(false);

    const hiddenFromPublic = await request(app).get('/api/v1/reviews');
    expect(hiddenFromPublic.body.data.some((r) => r.id === id)).toBe(false);

    const del = await request(app).delete(`/api/v1/admin/reviews/${id}`).set(auth());
    expect(del.status).toBe(200);
  });

  it('rejects a review with an out-of-range rating (422)', async () => {
    const res = await request(app).post('/api/v1/admin/reviews').set(auth()).send({
      authorName: 'Tom H.',
      city: 'Oxford',
      rating: 9,
      text: 'Rating out of range should be rejected.',
      publishedOn: '2026-07-15',
    });
    expect(res.status).toBe(422);
  });
});

describe('image uploads', () => {
  it('stores a real PNG and serves it back', async () => {
    const res = await request(app).post('/api/v1/admin/uploads').set(auth()).attach('file', PNG, { filename: 'site.png', contentType: 'image/png' });
    expect(res.status).toBe(201);
    expect(res.body.data.url).toMatch(/^\/uploads\/[0-9a-f-]+\.png$/);
    createdUploads.push(path.basename(res.body.data.url));

    const served = await request(app).get(res.body.data.url);
    expect(served.status).toBe(200);
    expect(served.headers['x-content-type-options']).toBe('nosniff');
  });

  it('rejects a non-image disguised as a PNG (422)', async () => {
    const fake = Buffer.from('<script>alert(1)</script>');
    const res = await request(app).post('/api/v1/admin/uploads').set(auth()).attach('file', fake, { filename: 'evil.png', contentType: 'image/png' });
    expect(res.status).toBe(422);
    expect(res.body.error.details[0].field).toBe('file');
  });

  it('rejects an upload without a file and requires authentication', async () => {
    const noFile = await request(app).post('/api/v1/admin/uploads').set(auth());
    expect(noFile.status).toBe(422);

    const anon = await request(app).post('/api/v1/admin/uploads').attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    expect(anon.status).toBe(401);
  });

  it('returns 404 for a missing upload', async () => {
    const res = await request(app).get('/uploads/does-not-exist.png');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
