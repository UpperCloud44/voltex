import { adminRequestService } from '../services/adminRequestService.js';

export const adminRequestController = {
  async list(req, res) {
    const { items, meta } = await adminRequestService.list(req.query);
    res.json({ data: items, meta });
  },

  async get(req, res) {
    res.json({ data: await adminRequestService.get(req.params.id) });
  },

  async updateStatus(req, res) {
    res.json({ data: await adminRequestService.updateStatus(req.params.id, req.body.status) });
  },

  async remove(req, res) {
    res.json({ data: await adminRequestService.remove(req.params.id) });
  },
};
