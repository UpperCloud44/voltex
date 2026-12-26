import { prisma } from '../config/prisma.js';
import { seedProjects, seedReviews, seedServices } from '../data/seedContent.js';
import { seedArticles as articleSeeds } from '../data/seedArticles.js';
import { articleRepository } from '../repositories/articleRepository.js';

// Idempotent catalogue seed: services and projects are upserted by slug, reviews are inserted once.
export async function seedCatalog() {
  await seedArticles();

  for (const s of seedServices) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: { title: s.title, icon: s.icon, short: s.short, description: s.description, order: s.order },
      create: { ...s, isPublished: true },
    });
  }

  for (const p of seedProjects) {
    const data = {
      title: p.title,
      category: p.category,
      description: p.description,
      location: p.location,
      image: p.image,
      completedAt: new Date(p.completedAt),
      order: p.order,
    };
    await prisma.project.upsert({
      where: { slug: p.slug },
      update: data,
      create: { ...data, slug: p.slug, isPublished: true },
    });
  }

  if ((await prisma.review.count()) === 0) {
    await prisma.review.createMany({
      data: seedReviews.map((r) => ({
        authorName: r.author,
        city: r.city,
        rating: r.rating,
        text: r.text,
        publishedOn: new Date(r.date),
        isPublished: true,
      })),
    });
  }
}

// Runs on every API start: fills an empty catalogue, so a fresh database shows services without a manual seed.
// Does nothing when at least one service exists, so admin changes are never overwritten.
export async function seedCatalogIfEmpty() {
  let changed = false;
  if ((await prisma.service.count()) === 0) {
    await seedCatalog();
    changed = true;
  }
  // Articles are seeded on their own, so databases that already have services still get the blog.
  if ((await articleRepository.count()) === 0) {
    await seedArticles();
    changed = true;
  }
  return changed;
}

// Blog articles: each is created only if its slug is free.
export async function seedArticles() {
  for (const a of articleSeeds) {
    await articleRepository.upsertIfMissing({ ...a, publishedOn: new Date(a.publishedOn), body: a.body.join('\n\n') });
  }
}

