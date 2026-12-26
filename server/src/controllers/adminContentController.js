import { adminContentService } from '../services/adminContentService.js';

// One controller per resource keeps the HTTP layer thin and readable.
export const adminServiceController = {
  list: async (_req, res) => res.json({ data: await adminContentService.listServices() }),
  create: async (req, res) => res.status(201).json({ data: await adminContentService.createService(req.body) }),
  update: async (req, res) => res.json({ data: await adminContentService.updateService(req.params.id, req.body) }),
  remove: async (req, res) => res.json({ data: await adminContentService.deleteService(req.params.id) }),
};

export const adminProjectController = {
  list: async (_req, res) => res.json({ data: await adminContentService.listProjects() }),
  create: async (req, res) => res.status(201).json({ data: await adminContentService.createProject(req.body) }),
  update: async (req, res) => res.json({ data: await adminContentService.updateProject(req.params.id, req.body) }),
  remove: async (req, res) => res.json({ data: await adminContentService.deleteProject(req.params.id) }),
};

export const adminReviewController = {
  list: async (_req, res) => res.json({ data: await adminContentService.listReviews() }),
  create: async (req, res) => res.status(201).json({ data: await adminContentService.createReview(req.body) }),
  update: async (req, res) => res.json({ data: await adminContentService.updateReview(req.params.id, req.body) }),
  remove: async (req, res) => res.json({ data: await adminContentService.deleteReview(req.params.id) }),
};
