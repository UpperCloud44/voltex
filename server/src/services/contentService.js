import { NotFoundError } from '../errors/AppError.js';
import { contentRepository } from '../repositories/contentRepository.js';

// Read-only public catalogue. Admin CRUD arrives in Stage 6 through the same layer.
export const contentService = {
  listServices: () => contentRepository.listServices(),

  listProjects: () => contentRepository.listProjects(),

  async getProject(slug) {
    const project = await contentRepository.findProjectBySlug(slug);
    if (!project) throw new NotFoundError('Проект не найден');
    return project;
  },

  listReviews: () => contentRepository.listReviews(),
};
