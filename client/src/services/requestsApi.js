import { apiClient } from './apiClient.js';

// POST /api/v1/requests — public endpoint for service quote requests.
export function createServiceRequest(payload) {
  return apiClient.post('/requests', payload);
}
