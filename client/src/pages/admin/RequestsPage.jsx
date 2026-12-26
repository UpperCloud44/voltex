import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';
import { adminApi } from '../../services/adminApi.js';
import { contentApi } from '../../services/contentApi.js';
import { ApiError } from '../../services/apiClient.js';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../../components/ui/AsyncState.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Button from '../../components/ui/Button.jsx';
import Pagination from '../../components/admin/Pagination.jsx';
import StatusBadge, { REQUEST_STATUSES } from '../../components/admin/StatusBadge.jsx';
import ConfirmDialog from '../../components/admin/ConfirmDialog.jsx';
import { cn } from '../../utils/cn.js';

const PAGE_SIZE = 20;
const SORTABLE = [
  { key: 'reference', label: 'Номер' },
  { key: 'clientName', label: 'Клиент' },
  { key: 'status', label: 'Статус' },
  { key: 'preferredDate', label: 'Желаемая дата' },
  { key: 'createdAt', label: 'Получена' },
];
const SELECT = 'rounded-xl border border-white/[0.12] bg-bg/60 px-3 py-2.5 text-sm text-text focus:border-accent focus:outline-none';

function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const fmtDate = (iso) => (iso ? new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

export default function RequestsPage() {
  const { token } = useAuth();
  const toast = useToast();

  const [search, setSearch] = useState('');
  const q = useDebounced(search.trim());
  const [status, setStatus] = useState('');
  const [serviceSlug, setServiceSlug] = useState('');
  const [sort, setSort] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  // Reset to the first page whenever the result set changes.
  useEffect(() => setPage(1), [q, status, serviceSlug, sort, order]);

  const services = useApi(() => contentApi.getServices(), []);
  const list = useApi(
    () => adminApi.listRequests(token, { q, status, serviceSlug, sort, order, page, pageSize: PAGE_SIZE }),
    [token, q, status, serviceSlug, sort, order, page]
  );

  const items = list.data?.data ?? [];
  const meta = list.data?.meta;
  const serviceOptions = useMemo(() => services.data?.data ?? [], [services.data]);

  const toggleSort = (key) => {
    if (sort === key) setOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    else {
      setSort(key);
      setOrder(key === 'createdAt' ? 'desc' : 'asc');
    }
  };

  const changeStatus = async (request, next) => {
    try {
      await adminApi.setRequestStatus(token, request.id, next);
      toast.success(`Статус изменён: ${REQUEST_STATUSES.find((s) => s.value === next)?.label}.`);
      list.reload();
      setSelected((s) => (s && s.id === request.id ? { ...s, status: next } : s));
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Не удалось изменить статус.');
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await adminApi.deleteRequest(token, pendingDelete.id);
      toast.success('Заявка удалена.');
      setPendingDelete(null);
      setSelected(null);
      list.reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Не удалось удалить заявку.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-serif text-4xl">Заявки</h1>
        <p className="mt-2 text-sm text-text-muted">Заявки с сайта. Поиск, фильтрация, сортировка и смена статуса.</p>
      </div>

      <div className="surface grid gap-4 p-5 md:grid-cols-[1fr_auto_auto] md:items-end">
        <div className="flex flex-col gap-2">
          <label htmlFor="req-search" className="text-[11px] uppercase tracking-[0.14em] text-text-muted">
            Поиск
          </label>
          <input
            id="req-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Имя, email, телефон, номер или адрес"
            className="rounded-xl border border-white/[0.12] bg-bg/60 px-4 py-2.5 text-sm text-text placeholder:text-text-muted/50 focus:border-accent focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="req-status" className="text-[11px] uppercase tracking-[0.14em] text-text-muted">
            Статус
          </label>
          <select id="req-status" value={status} onChange={(e) => setStatus(e.target.value)} className={SELECT}>
            <option value="">Все статусы</option>
            {REQUEST_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="req-service" className="text-[11px] uppercase tracking-[0.14em] text-text-muted">
            Услуга
          </label>
          <select id="req-service" value={serviceSlug} onChange={(e) => setServiceSlug(e.target.value)} className={SELECT}>
            <option value="">Все услуги</option>
            {serviceOptions.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {list.loading && <LoadingBlock rows={2} />}
      {list.error && <ErrorBlock message={list.error.message} onRetry={list.reload} />}

      {!list.loading && !list.error && items.length === 0 && (
        <EmptyBlock>{q || status || serviceSlug ? 'Нет заявок, подходящих под фильтры.' : 'Заявок пока нет.'}</EmptyBlock>
      )}

      {!list.loading && !list.error && items.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead className="bg-bg-alt text-[11px] uppercase tracking-[0.14em] text-text-muted">
                <tr>
                  {SORTABLE.map((c) => (
                    <th key={c.key} className="px-5 py-4 font-medium" aria-sort={sort === c.key ? (order === 'asc' ? 'ascending' : 'descending') : 'none'}>
                      <button type="button" onClick={() => toggleSort(c.key)} className={cn('inline-flex items-center gap-1 hover:text-text', sort === c.key && 'text-accent')}>
                        {c.label}
                        <span aria-hidden="true">{sort === c.key ? (order === 'asc' ? '↑' : '↓') : ''}</span>
                      </button>
                    </th>
                  ))}
                  <th className="px-5 py-4 font-medium">Услуга</th>
                  <th className="px-5 py-4 text-right font-medium">Действия</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id} className="border-t border-white/[0.06] hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-mono text-xs text-accent">{r.reference}</td>
                    <td className="px-5 py-4">
                      <p className="text-text">{r.clientName}</p>
                      <p className="text-xs text-text-muted">{r.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <label className="sr-only" htmlFor={`st-${r.id}`}>
                        Статус for {r.reference}
                      </label>
                      <select id={`st-${r.id}`} value={r.status} onChange={(e) => changeStatus(r, e.target.value)} className={cn(SELECT, 'py-1.5 text-xs')}>
                        {REQUEST_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 text-text-muted">{fmtDate(r.preferredDate)}</td>
                    <td className="px-5 py-4 text-text-muted">{fmtDate(r.createdAt)}</td>
                    <td className="px-5 py-4 text-text-muted">{r.service?.title}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <button type="button" onClick={() => setSelected(r)} className="mr-4 text-accent hover:underline">
                        Открыть
                      </button>
                      <button type="button" onClick={() => setPendingDelete(r)} className="text-red-300 hover:underline">
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {meta && <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onPage={setPage} />}
        </>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)} title={selected ? `Заявка ${selected.reference}` : ''} size="lg">
        {selected && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={selected.status} />
              <span className="text-xs text-text-muted">Получена {fmtDate(selected.createdAt)}</span>
            </div>
            <dl className="grid gap-5 sm:grid-cols-2">
              <Detail label="Клиент" value={selected.clientName} />
              <Detail label="Услуга" value={selected.service?.title} />
              <Detail label="Email" value={<a className="text-accent hover:underline" href={`mailto:${selected.email}`}>{selected.email}</a>} />
              <Detail label="Телефон" value={<a className="text-accent hover:underline" href={`tel:${selected.phone}`}>{selected.phone}</a>} />
              <Detail label="Адрес" value={selected.address} wide />
              <Detail label="Желаемая дата" value={fmtDate(selected.preferredDate)} />
              <Detail label="Согласие на обработку" value={selected.consentAt ? `Да, ${fmtDate(selected.consentAt)}` : 'No'} />
              <Detail label="Описание" value={<span className="whitespace-pre-line">{selected.description}</span>} wide />
            </dl>
            <div className="flex flex-col gap-3 border-t border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <label className="flex items-center gap-3 text-sm text-text-muted">
                Сменить статус
                <select value={selected.status} onChange={(e) => changeStatus(selected, e.target.value)} className={SELECT}>
                  {REQUEST_STATUSES.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <Button variant="outline" size="sm" onClick={() => setPendingDelete(selected)}>
                Удалить заявку
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Удалить заявку?"
        message={`Заявка ${pendingDelete?.reference} от ${pendingDelete?.clientName} будет удалена безвозвратно.`}
        busy={busy}
        onCancel={() => setPendingDelete(null)}
        onConfirm={remove}
      />
    </div>
  );
}

function Detail({ label, value, wide }) {
  return (
    <div className={cn(wide && 'sm:col-span-2')}>
      <dt className="eyebrow mb-2 text-[10px]">{label}</dt>
      <dd className="text-sm text-text">{value || '—'}</dd>
    </div>
  );
}
