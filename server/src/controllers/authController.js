import { authService } from '../services/authService.js';

// HTTP layer only: reads the request, calls a service, shapes the response.
export const authController = {
  async login(req, res) {
    const result = await authService.login(req.body);
    res.json({ data: result });
  },

  async register(req, res) {
    const result = await authService.register(req.body);
    res.status(201).json({ data: result });
  },

  async me(req, res) {
    res.json({ data: { user: req.user } });
  },
};
