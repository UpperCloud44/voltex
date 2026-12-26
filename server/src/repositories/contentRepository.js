import { prisma } from '../config/prisma.js';

const isoDate = (d) => (d ? d.toISOString().slice(0, 10) : null);

// Maps database rows to the public API shape (Prisma field names stay inside this layer).
const toReview = (r) => ({
  id: r.id,
  author: r.authorName,
  city: r.city,
  rating: r.rating,
  text: r.text,
  date: isoDate(r.publishedOn),
});

const toProject = (p) => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  category: p.category,
  description: p.description,
  location: p.location,
  image: p.image,
  images: p.images,
  completedAt: isoDate(p.completedAt),
  order: p.order,
});

export const contentRepository = {
  // ---- Public reads ----
  async listServices({ publishedOnly = true } = {}) {
    return prisma.service.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      orderBy: { order: 'asc' },
    });
  },

  findServiceBySlug(slug) {
    return prisma.service.findUnique({ where: { slug } });
  },

  async listProjects({ publishedOnly = true } = {}) {
    const rows = await prisma.project.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      orderBy: { order: 'asc' },
    });
    return rows.map(toProject);
  },

  async findProjectBySlug(slug) {
    const row = await prisma.project.findFirst({ where: { slug, isPublished: true } });
    return row ? toProject(row) : null;
  },

  async listReviews({ publishedOnly = true } = {}) {
    const rows = await prisma.review.findMany({
      where: publishedOnly ? { isPublished: true } : undefined,
      orderBy: [{ publishedOn: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map(toReview);
  },

  // ---- Services (admin) ----
  listAllServices() {
    return prisma.service.findMany({
      orderBy: { order: 'asc' },
      include: { _count: { select: { requests: true } } },
    });
  },
  findServiceById(id) {
    return prisma.service.findUnique({ where: { id } });
  },
  createService(data) {
    return prisma.service.create({ data });
  },
  updateService(id, data) {
    return prisma.service.update({ where: { id }, data });
  },
  deleteService(id) {
    return prisma.service.delete({ where: { id } });
  },

  // ---- Projects (admin) ----
  listAllProjects() {
    return prisma.project.findMany({ orderBy: { order: 'asc' } });
  },
  findProjectById(id) {
    return prisma.project.findUnique({ where: { id } });
  },
  createProject(data) {
    return prisma.project.create({ data });
  },
  updateProject(id, data) {
    return prisma.project.update({ where: { id }, data });
  },
  deleteProject(id) {
    return prisma.project.delete({ where: { id } });
  },

  // ---- Reviews (admin) ----
  listAllReviews() {
    return prisma.review.findMany({ orderBy: [{ publishedOn: 'desc' }, { createdAt: 'desc' }] });
  },
  findReviewById(id) {
    return prisma.review.findUnique({ where: { id } });
  },
  createReview(data) {
    return prisma.review.create({ data });
  },
  updateReview(id, data) {
    return prisma.review.update({ where: { id }, data });
  },
  deleteReview(id) {
    return prisma.review.delete({ where: { id } });
  },

  // ---- Aggregates (dashboard) ----
  async countCatalogue() {
    const [services, projects, reviews, avg] = await Promise.all([
      prisma.service.count({ where: { isPublished: true } }),
      prisma.project.count({ where: { isPublished: true } }),
      prisma.review.count({ where: { isPublished: true } }),
      prisma.review.aggregate({ where: { isPublished: true }, _avg: { rating: true } }),
    ]);
    return { services, projects, reviews, averageRating: avg._avg.rating ? Number(avg._avg.rating.toFixed(2)) : null };
  },
};
