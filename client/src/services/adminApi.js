import { apiClient } from './apiClient.js';

// Every call takes the admin token explicitly; the server enforces the ADMIN role on each route.
const resource = (name) => ({
  list: (token) => apiClient.get(`/admin/${name}`, { token }),
  create: (token, body) => apiClient.post(`/admin/${name}`, body, { token }),
  update: (token, id, body) => apiClient.put(`/admin/${name}/${id}`, body, { token }),
  remove: (token, id) => apiClient.delete(`/admin/${name}/${id}`, { token }),
});

export const adminApi = {
  stats: (token) => apiClient.get('/admin/stats', { token }),

  listRequests: (token, params) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== '')).toString();
    return apiClient.get(`/admin/requests?${qs}`, { token });
  },
  getRequest: (token, id) => apiClient.get(`/admin/requests/${id}`, { token }),
  setRequestStatus: (token, id, status) => apiClient.patch(`/admin/requests/${id}/status`, { status }, { token }),
  deleteRequest: (token, id) => apiClient.delete(`/admin/requests/${id}`, { token }),

  users: {
    list: (token, params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return apiClient.get(`/admin/users${qs ? `?${qs}` : ''}`, { token });
    },
    createStaff: (token, body) => apiClient.post('/admin/users', body, { token }),
    changeRole: (token, id, role) => apiClient.patch(`/admin/users/${id}/role`, { role }, { token }),
  },

  services: resource('services'),
  projects: resource('projects'),
  reviews: resource('reviews'),

  upload: (token, file) => {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post('/admin/uploads', form, { token });
  },
};
