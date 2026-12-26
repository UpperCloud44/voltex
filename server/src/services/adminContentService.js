import { NotFoundError, ValidationError } from '../errors/AppError.js';
import { contentRepository } from '../repositories/contentRepository.js';
import { slugify } from '../utils/slugify.js';

// Admin CRUD for the public catalogue. Slugs come from titles unless given explicitly.
const toDate = (value) => (value ? new Date(`${value}T00:00:00.000Z`) : null);

function resolveSlug(input) {
  const slug = input.slug || slugify(input.title);
  if (!slug) {
    throw new ValidationError([{ field: 'title', message: 'Название должно содержать буквы или цифры' }]);
  }
  return slug;
}

export const adminContentService = {
  // ---- Services ----
  listServices: () => contentRepository.listAllServices(),

  createService(input) {
    return contentRepository.createService({ ...input, slug: resolveSlug(input) });
  },

  async updateService(id, input) {
    if (!(await contentRepository.findServiceById(id))) throw new NotFoundError('Услуга не найдена');
    return contentRepository.updateService(id, input);
  },

  async deleteService(id) {
    if (!(await contentRepository.findServiceById(id))) throw new NotFoundError('Услуга не найдена');
    await contentRepository.deleteService(id);
    return { id, deleted: true };
  },

  // ---- Projects ----
  listProjects: () => contentRepository.listAllProjects(),

  createProject(input) {
    return contentRepository.createProject({
      ...input,
      slug: resolveSlug(input),
      completedAt: toDate(input.completedAt),
    });
  },

  async updateProject(id, input) {
    if (!(await contentRepository.findProjectById(id))) throw new NotFoundError('Проект не найден');
    const data = { ...input };
    if (input.completedAt !== undefined) data.completedAt = toDate(input.completedAt);
    return contentRepository.updateProject(id, data);
  },

  async deleteProject(id) {
    if (!(await contentRepository.findProjectById(id))) throw new NotFoundError('Проект не найден');
    await contentRepository.deleteProject(id);
    return { id, deleted: true };
  },

  // ---- Reviews ----
  listReviews: () => contentRepository.listAllReviews(),

  createReview(input) {
    return contentRepository.createReview({ ...input, publishedOn: toDate(input.publishedOn) });
  },

  async updateReview(id, input) {
    if (!(await contentRepository.findReviewById(id))) throw new NotFoundError('Отзыв не найден');
    const data = { ...input };
    if (input.publishedOn !== undefined) data.publishedOn = toDate(input.publishedOn);
    return contentRepository.updateReview(id, data);
  },

  async deleteReview(id) {
    if (!(await contentRepository.findReviewById(id))) throw new NotFoundError('Отзыв не найден');
    await contentRepository.deleteReview(id);
    return { id, deleted: true };
  },
};
