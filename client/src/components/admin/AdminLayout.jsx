import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Logo from '../layout/Logo.jsx';
import { cn } from '../../utils/cn.js';

// roles: кому видна ссылка. Модератор видит заявки, отзывы и обзор; остальное — только администратору.
const LINKS = [
  { to: '/admin', label: 'Обзор', end: true, roles: ['ADMIN', 'MODERATOR'] },
  { to: '/admin/requests', label: 'Заявки', roles: ['ADMIN', 'MODERATOR'] },
  { to: '/admin/services', label: 'Услуги', roles: ['ADMIN'] },
  { to: '/admin/projects', label: 'Проекты', roles: ['ADMIN'] },
  { to: '/admin/reviews', label: 'Отзывы', roles: ['ADMIN', 'MODERATOR'] },
  { to: '/admin/users', label: 'Пользователи', roles: ['ADMIN'] },
];

const ROLE_LABEL = { ADMIN: 'Администратор', MODERATOR: 'Модератор', USER: 'Пользователь' };

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate('/login', { replace: true });
  };
  const visibleLinks = LINKS.filter((l) => l.roles.includes(user?.role));

  const linkClass = ({ isActive }) =>
    cn('whitespace-nowrap rounded-xl px-4 py-2.5 text-sm transition', isActive ? 'bg-accent/15 text-accent' : 'text-text-muted hover:bg-white/[0.04] hover:text-text');

  return (
    <div className="min-h-screen lg:flex">
      <aside className="border-b border-white/[0.08] bg-bg-alt/60 lg:fixed lg:inset-y-0 lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-start lg:gap-10 lg:px-6 lg:py-8">
          <Logo compact />
          <nav aria-label="Навигация админки" className="flex flex-wrap gap-2 lg:flex-col">
            {visibleLinks.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden lg:mt-auto lg:block lg:w-full lg:space-y-4">
            <div className="min-w-0">
              <p className="text-xs text-accent">{ROLE_LABEL[user?.role]}</p>
              <p className="truncate text-xs text-text-muted" title={user?.email}>
                {user?.email}
              </p>
            </div>
            <button type="button" onClick={signOut} className="text-sm text-accent hover:underline">
              Выйти
            </button>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-white/[0.08] px-5 py-3 text-xs lg:hidden">
          <NavLink to="/" className="text-text-muted hover:text-accent">
            Открыть сайт
          </NavLink>
          <button type="button" onClick={signOut} className="text-accent hover:underline">
            Выйти
          </button>
        </div>
      </aside>

      <main className="flex-1 px-5 py-10 lg:ml-64 lg:px-12 lg:py-12">
        <Outlet />
      </main>
    </div>
  );
}
