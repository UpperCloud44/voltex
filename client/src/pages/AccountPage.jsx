import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useApi } from '../hooks/useApi.js';
import { accountApi } from '../services/accountApi.js';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/ui/AsyncState.jsx';
import Button from '../components/ui/Button.jsx';
import StatusBadge from '../components/admin/StatusBadge.jsx';
import PageHero from '../components/ui/PageHero.jsx';

const dateFmt = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: 'long', year: 'numeric' });

export default function AccountPage() {
  const { user, token, status, logout, isStaff } = useAuth();
  const navigate = useNavigate();
  const requests = useApi(() => accountApi.myRequests(token), [token]);
  const items = requests.data?.data ?? [];

  if (status === 'anonymous') return <Navigate to="/login" replace />;
  if (status === 'authenticated' && isStaff) return <Navigate to="/admin" replace />;

  const signOut = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <>
      <PageHero eyebrow="Личный кабинет" title={`Здравствуйте, ${user?.name ?? ''}`}>
        <p className="mt-6 max-w-xl text-text-muted">Здесь вы видите все свои заявки и их статусы.</p>
      </PageHero>
      <section className="mx-auto max-w-4xl px-5 py-16 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-3xl">Мои заявки</h2>
          <div className="flex gap-3">
            <Button to="/contact#quote" size="sm" arrow>
              Новая заявка
            </Button>
            <Button variant="outline" size="sm" onClick={signOut}>
              Выйти
            </Button>
          </div>
        </div>

        {requests.loading && <LoadingBlock />}
        {requests.error && <ErrorBlock message="Не удалось загрузить заявки." onRetry={requests.reload} />}
        {!requests.loading && !requests.error && items.length === 0 && (
          <EmptyBlock>Заявок пока нет. Оставьте первую заявку — она появится здесь.</EmptyBlock>
        )}

        <ul className="flex flex-col gap-4">
          {items.map((r) => (
            <li key={r.reference} className="surface flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-xs tracking-wider text-text-muted">{r.reference}</p>
                <p className="mt-1 text-lg text-text">{r.serviceTitle}</p>
                <p className="mt-1 text-sm text-text-muted">
                  {r.address} · создана {dateFmt.format(new Date(r.createdAt))}
                </p>
              </div>
              <StatusBadge status={r.status} />
            </li>
          ))}
        </ul>
        <p className="mt-10 text-center text-sm text-text-muted">
          Вопросы по заявке? <Link to="/contact" className="text-accent hover:underline">Свяжитесь с нами</Link>
        </p>
      </section>
    </>
  );
}
