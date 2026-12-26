import { prisma } from '../config/prisma.js';

const isoDate = (d) => (d ? d.toISOString().slice(0, 10) : null);

// Maps database rows to the public API shape.
export const toArticle = (a, { withBody = false } = {}) => ({
  id: a.id,
  slug: a.slug,
  title: a.title,
  excerpt: a.excerpt,
  date: isoDate(a.publishedOn),
  ...(withBody ? { body: a.body.split('\n\n') } : {}),
});

export const articleRepository = {
  async listPublished() {
    const rows = await prisma.article.findMany({
      where: { isPublished: true },
      orderBy: [{ publishedOn: 'desc' }, { createdAt: 'desc' }],
    });
    return rows.map((r) => toArticle(r));
  },

  async findPublishedBySlug(slug) {
    const row = await prisma.article.findFirst({ where: { slug, isPublished: true } });
    return row ? toArticle(row, { withBody: true }) : null;
  },

  count() {
    return prisma.article.count();
  },

  createMany(data) {
    return prisma.article.createMany({ data });
  },

  // Creates an article only if its slug is free, so existing edits are never overwritten.
  upsertIfMissing(data) {
    return prisma.article.upsert({ where: { slug: data.slug }, update: {}, create: data });
  },
};
