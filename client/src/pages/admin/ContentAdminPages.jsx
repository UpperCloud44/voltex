import ResourcePage from '../../components/admin/ResourcePage.jsx';
import { adminApi } from '../../services/adminApi.js';
import { PROJECT_CONFIG, REVIEW_CONFIG, SERVICE_CONFIG } from './resources.jsx';

export function ServicesAdminPage() {
  return <ResourcePage {...SERVICE_CONFIG} resource={adminApi.services} />;
}

export function ProjectsAdminPage() {
  return <ResourcePage {...PROJECT_CONFIG} resource={adminApi.projects} />;
}

export function ReviewsAdminPage() {
  return <ResourcePage {...REVIEW_CONFIG} resource={adminApi.reviews} />;
}
