import { NotFoundError } from '../errors/AppError.js';
import { articleRepository } from '../repositories/articleRepository.js';

// Public blog reads. Only published articles are visible.
export const articleService = {
  listArticles: () => articleRepository.listPublished(),

  async getArticle(slug) {
    const article = await articleRepository.findPublishedBySlug(slug);
    if (!article) throw new NotFoundError('Статья не найдена');
    return article;
  },
};
