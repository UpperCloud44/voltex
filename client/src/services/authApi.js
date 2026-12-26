import { apiClient } from './apiClient.js';

export const authApi = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  register: (body) => apiClient.post('/auth/register', body),
  me: (token) => apiClient.get('/auth/me', { token }),
};
