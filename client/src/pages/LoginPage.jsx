import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ApiError } from '../services/apiClient.js';
import Button from '../components/ui/Button.jsx';
import Logo from '../components/layout/Logo.jsx';

// Общий вход для клиентов и сотрудников. Сотрудников отправляем в админку, клиентов — в личный кабинет.
export default function LoginPage() {
  const { login, status, isStaff } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (status === 'authenticated') return <Navigate to={isStaff ? '/admin' : '/account'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Введите email и пароль.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const user = await login(email.trim(), password);
      const staff = ['ADMIN', 'MODERATOR'].includes(user.role);
      navigate(location.state?.from || (staff ? '/admin' : '/account'), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError && err.status === 401 ? 'Неверный email или пароль.' : err.message || 'Не удалось войти. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-white/[0.12] bg-bg/60 px-4 py-3 focus:border-accent focus:outline-none focus:shadow-glow';

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="mb-10 flex justify-center">
          <Logo />
        </div>
        <form onSubmit={submit} noValidate className="surface flex flex-col gap-6 p-8 md:p-10">
          <div>
            <p className="eyebrow mb-3">Личный кабинет</p>
            <h1 className="font-serif text-4xl">Вход</h1>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="login-email" className="text-[12px] font-medium uppercase tracking-[0.14em] text-text-muted">
              Эл. почта
            </label>
            <input id="login-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="login-password" className="text-[12px] font-medium uppercase tracking-[0.14em] text-text-muted">
              Пароль
            </label>
            <input id="login-password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <Button type="submit" size="lg" disabled={busy}>
            {busy ? 'Вход…' : 'Войти'}
          </Button>
          <p className="text-center text-sm text-text-muted">
            Нет аккаунта?{' '}
            <Link to="/register" className="text-accent hover:underline">
              Зарегистрироваться
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
