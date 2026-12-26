import { apiClient } from './apiClient.js';

// Personal area: the signed-in user's own requests.
export const accountApi = {
  myRequests: (token) => apiClient.get('/account/requests', { token }),
};
