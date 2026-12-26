import { contentService } from '../services/contentService.js';

export const contentController = {
  async listServices(_req, res) {
    res.json({ data: await contentService.listServices() });
  },

  async listProjects(_req, res) {
    res.json({ data: await contentService.listProjects() });
  },

  async getProject(req, res) {
    res.json({ data: await contentService.getProject(req.params.slug) });
  },

  async listReviews(_req, res) {
    res.json({ data: await contentService.listReviews() });
  },
};
