import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import { adminApi } from '../../services/adminApi.js';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../../components/ui/AsyncState.jsx';
import StatusBadge, { REQUEST_STATUSES } from '../../components/admin/StatusBadge.jsx';

function StatCard({ label, value, hint }) {
  return (
    <div className="surface p-6">
      <p className="eyebrow mb-4">{label}</p>
      <p className="font-serif text-5xl text-text">{value}</p>
      {hint && <p className="mt-3 text-xs text-text-muted">{hint}</p>}
    </div>
  );
}

export default function DashboardPage() {
  const { token } = useAuth();
  const stats = useApi(() => adminApi.stats(token), [token]);

  if (stats.loading) return <LoadingBlock rows={2} />;
  if (stats.error) return <ErrorBlock message={stats.error.message} onRetry={stats.reload} />;

  const { requests, catalogue, recentRequests } = stats.data.data;
  const max = Math.max(1, ...REQUEST_STATUSES.map((s) => requests.byStatus[s.value]));

  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="font-serif text-4xl">Обзор</h1>
        <p className="mt-2 text-sm text-text-muted">Обзор входящих заявок и опубликованного каталога.</p>
      </div>

      <section aria-label="Итоги по заявкам" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Всего заявок" value={requests.total} />
        <StatCard label="За 7 дней" value={requests.last7Days} />
        <StatCard label="За 30 дней" value={requests.last30Days} />
        <StatCard label="Новая" value={requests.byStatus.NEW} hint="Ждут первого ответа" />
      </section>

      <div className="grid gap-8 xl:grid-cols-5">
        <section aria-label="Заявки по статусам" className="surface p-6 xl:col-span-2">
          <h2 className="font-serif text-2xl">По статусам</h2>
          <ul className="mt-6 space-y-5">
            {REQUEST_STATUSES.map((s) => {
              const count = requests.byStatus[s.value];
              return (
                <li key={s.value}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-text-muted">{s.label}</span>
                    <span className="text-text">{count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-accent shadow-glow transition-all" style={{ width: `${(count / max) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-label="Catalogue" className="surface grid content-start gap-6 p-6 sm:grid-cols-3 xl:col-span-3">
          <div>
            <p className="eyebrow mb-3">Услуги</p>
            <p className="font-serif text-4xl">{catalogue.services}</p>
            <p className="mt-1 text-xs text-text-muted">опубликовано</p>
          </div>
          <div>
            <p className="eyebrow mb-3">Проекты</p>
            <p className="font-serif text-4xl">{catalogue.projects}</p>
            <p className="mt-1 text-xs text-text-muted">опубликовано</p>
          </div>
          <div>
            <p className="eyebrow mb-3">Отзывы</p>
            <p className="font-serif text-4xl">{catalogue.reviews}</p>
            <p className="mt-1 text-xs text-text-muted">{catalogue.averageRating ? `средняя оценка ${catalogue.averageRating} ★` : 'оценок пока нет'}</p>
          </div>
        </section>
      </div>

      <section aria-label="Последние заявки">
        <div className="mb-5 flex items-end justify-between">
          <h2 className="font-serif text-2xl">Последние заявки</h2>
          <Link to="/admin/requests" className="text-sm text-accent hover:underline">
            Все заявки
          </Link>
        </div>
        {recentRequests.length === 0 ? (
          <EmptyBlock>Заявок пока нет. Они появятся здесь, как только кто-то воспользуется формой.</EmptyBlock>
        ) : (
          <ul className="surface divide-y divide-white/[0.06]">
            {recentRequests.map((r) => (
              <li key={r.id} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-text">{r.clientName}</p>
                  <p className="text-xs text-text-muted">
                    {r.reference} · {r.service?.title} · {new Date(r.createdAt).toLocaleString('ru-RU')}
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
