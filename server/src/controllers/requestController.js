import { requestService } from '../services/requestService.js';

export const requestController = {
  async create(req, res) {
    const result = await requestService.create(req.body, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
      userId: req.user?.id ?? null,
    });
    res.status(201).json({ data: result });
  },
};
