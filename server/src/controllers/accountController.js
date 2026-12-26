import { accountService } from '../services/accountService.js';

export const accountController = {
  async myRequests(req, res) {
    res.json({ data: await accountService.listMyRequests(req.user.id) });
  },
};
