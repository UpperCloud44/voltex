import { articleService } from '../services/articleService.js';

export const articleController = {
  async listArticles(_req, res) {
    res.json({ data: await articleService.listArticles() });
  },

  async getArticle(req, res) {
    res.json({ data: await articleService.getArticle(req.params.slug) });
  },
};
