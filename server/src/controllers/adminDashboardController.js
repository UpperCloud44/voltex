import { statsService } from '../services/statsService.js';
import { uploadService } from '../services/uploadService.js';

export const adminDashboardController = {
  async stats(_req, res) {
    res.json({ data: await statsService.dashboard() });
  },

  async upload(req, res) {
    res.status(201).json({ data: await uploadService.saveImage(req.file) });
  },
};
