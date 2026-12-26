import { adminUserService } from '../services/adminUserService.js';

// HTTP layer only.
export const adminUserController = {
  async list(req, res) {
    const { items, meta } = await adminUserService.list(req.query);
    res.json({ data: items, meta });
  },

  async createStaff(req, res) {
    res.status(201).json({ data: await adminUserService.createStaff(req.body) });
  },

  async changeRole(req, res) {
    res.json({ data: await adminUserService.changeRole(req.user, req.params.id, req.body.role) });
  },
};
