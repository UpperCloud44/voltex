import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ApiError } from '../services/apiClient.js';
import Button from '../components/ui/Button.jsx';
import Logo from '../components/layout/Logo.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function RegisterPage() {
  const { register, status } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (status === 'authenticated') return <Navigate to="/account" replace />;

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((err) => ({ ...err, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (values.name.trim().length < 2) next.name = 'Введите имя (не менее 2 символов).';
    if (!EMAIL_RE.test(values.email.trim())) next.email = 'Введите корректный email.';
    if (values.password.length < 8) next.password = 'Пароль должен быть не короче 8 символов.';
    return next;
  };

  const submit = async (e) => {
    e.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    setFormError(null);
    try {
      await register({ name: values.name.trim(), email: values.email.trim(), password: values.password });
      navigate('/account', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && Array.isArray(err.details)) {
        const serverErrors = {};
        err.details.forEach((d) => d.field && (serverErrors[d.field] = d.message));
        setErrors(serverErrors);
      } else {
        setFormError(err.message || 'Не удалось зарегистрироваться. Попробуйте ещё раз.');
      }
    } finally {
      setBusy(false);
    }
  };

  const inputClass = (name) =>
    `w-full rounded-xl border bg-bg/60 px-4 py-3 focus:border-accent focus:outline-none focus:shadow-glow ${errors[name] ? 'border-red-500/60' : 'border-white/[0.12]'}`;

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-md">
        <div className="mb-10 flex justify-center">
          <Logo />
        </div>
        <form onSubmit={submit} noValidate className="surface flex flex-col gap-6 p-8 md:p-10">
          <div>
            <p className="eyebrow mb-3">Личный кабинет</p>
            <h1 className="font-serif text-4xl">Регистрация</h1>
            <p className="mt-3 text-sm text-text-muted">В кабинете видно все ваши заявки и их статусы.</p>
          </div>

          {[
            { name: 'name', label: 'Имя и фамилия', type: 'text', autoComplete: 'name' },
            { name: 'email', label: 'Эл. почта', type: 'email', autoComplete: 'email' },
            { name: 'password', label: 'Пароль (не короче 8 символов)', type: 'password', autoComplete: 'new-password' },
          ].map((f) => (
            <div key={f.name} className="flex flex-col gap-2">
              <label htmlFor={`reg-${f.name}`} className="text-[12px] font-medium uppercase tracking-[0.14em] text-text-muted">
                {f.label}
              </label>
              <input
                id={`reg-${f.name}`}
                name={f.name}
                type={f.type}
                autoComplete={f.autoComplete}
                value={values[f.name]}
                onChange={set(f.name)}
                className={inputClass(f.name)}
                aria-invalid={!!errors[f.name]}
              />
              {errors[f.name] && (
                <p role="alert" className="text-xs text-red-400">
                  {errors[f.name]}
                </p>
              )}
            </div>
          ))}

          {formError && (
            <p role="alert" className="text-sm text-red-400">
              {formError}
            </p>
          )}

          <Button type="submit" size="lg" disabled={busy}>
            {busy ? 'Создаём аккаунт…' : 'Создать аккаунт'}
          </Button>
          <p className="text-center text-sm text-text-muted">
            Уже есть аккаунт?{' '}
            <Link to="/login" className="text-accent hover:underline">
              Войти
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
