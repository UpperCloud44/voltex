import { apiClient } from './apiClient.js';

// Public, read-only catalogue endpoints.
export const contentApi = {
  getServices: () => apiClient.get('/services'),
  getProjects: () => apiClient.get('/projects'),
  getProject: (slug) => apiClient.get(`/projects/${encodeURIComponent(slug)}`),
  getReviews: () => apiClient.get('/reviews'),
  getArticles: () => apiClient.get('/articles'),
  getArticle: (slug) => apiClient.get(`/articles/${encodeURIComponent(slug)}`),
};
