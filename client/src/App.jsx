import { Route, Routes } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import RequireAdmin, { RequireRole } from './routes/RequireAdmin.jsx';
import { QuoteModalProvider } from './context/QuoteModalContext.jsx';
import AdminLayout from './components/admin/AdminLayout.jsx';
import HomePage from './pages/HomePage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';
import PortfolioPage from './pages/PortfolioPage.jsx';
import ProjectPage from './pages/ProjectPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ReviewsPage from './pages/ReviewsPage.jsx';
import AreasPage from './pages/AreasPage.jsx';
import BlogPage from './pages/BlogPage.jsx';
import BlogPostPage from './pages/BlogPostPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import AccountPage from './pages/AccountPage.jsx';
import UsersAdminPage from './pages/admin/UsersAdminPage.jsx';
import DashboardPage from './pages/admin/DashboardPage.jsx';
import RequestsPage from './pages/admin/RequestsPage.jsx';
import { ServicesAdminPage, ProjectsAdminPage, ReviewsAdminPage } from './pages/admin/ContentAdminPages.jsx';

export default function App() {
  return (
    <QuoteModalProvider>
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route path="account" element={<AccountPage />} />
      <Route path="admin/login" element={<LoginPage />} />

      <Route path="admin" element={<RequireAdmin />}>
        <Route element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="requests" element={<RequestsPage />} />
          <Route element={<RequireRole roles={['ADMIN']} />}>
            <Route path="services" element={<ServicesAdminPage />} />
            <Route path="projects" element={<ProjectsAdminPage />} />
            <Route path="users" element={<UsersAdminPage />} />
          </Route>
          <Route path="reviews" element={<ReviewsAdminPage />} />
        </Route>
      </Route>

      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="portfolio" element={<PortfolioPage />} />
        <Route path="portfolio/:slug" element={<ProjectPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="reviews" element={<ReviewsPage />} />
        <Route path="areas" element={<AreasPage />} />
        <Route path="blog" element={<BlogPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </QuoteModalProvider>
  );
}
