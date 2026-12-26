import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function Checking() {
  return (
    <div className="flex min-h-screen items-center justify-center text-sm text-text-muted" role="status">
      Проверяем сессию…
    </div>
  );
}

// Клиентская защита только для удобства. Реальная проверка выполняется на сервере (authenticate + requireRole).
// Админка доступна администраторам и модераторам.
export default function RequireAdmin() {
  const { status, isStaff } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <Checking />;
  if (status !== 'authenticated') return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isStaff) return <Navigate to="/account" replace />;
  return <Outlet />;
}

// Раздел только для администратора (услуги, проекты, пользователи). Модератор увидит сообщение.
export function RequireRole({ roles }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="surface mx-auto mt-10 max-w-lg p-8 text-center">
        <p className="eyebrow mb-3">Доступ ограничен</p>
        <p className="text-text-muted">Этот раздел доступен только администратору.</p>
      </div>
    );
  }
  return <Outlet />;
}
