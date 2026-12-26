import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import { adminApi } from '../../services/adminApi.js';
import { ApiError } from '../../services/apiClient.js';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../../components/ui/AsyncState.jsx';
import Button from '../../components/ui/Button.jsx';
import Modal from '../../components/ui/Modal.jsx';
import Pagination from '../../components/admin/Pagination.jsx';
import { cn } from '../../utils/cn.js';

export const ROLES = [
  { value: 'USER', label: 'Пользователь' },
  { value: 'MODERATOR', label: 'Модератор' },
  { value: 'ADMIN', label: 'Администратор' },
];
const EMPTY_STAFF = { name: '', email: '', password: '', role: 'MODERATOR' };
const field = 'w-full rounded-xl border border-white/[0.12] bg-bg/60 px-4 py-3 focus:border-accent focus:outline-none focus:shadow-glow';

export default function UsersAdminPage() {
  const { token, user: me } = useAuth();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState(EMPTY_STAFF);
  const [formError, setFormError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const users = useApi(() => adminApi.users.list(token, { page, pageSize: 20 }), [token, page]);
  const items = users.data?.data ?? [];
  const meta = users.data?.meta;

  const changeRole = async (id, role) => {
    setBusyId(id);
    try {
      await adminApi.users.changeRole(token, id, role);
      toast.success('Роль обновлена.');
      users.reload();
    } catch (err) {
      toast.error(err.message || 'Не удалось изменить роль.');
    } finally {
      setBusyId(null);
    }
  };

  const submitStaff = async (e) => {
    e.preventDefault();
    setFormError(null);
    try {
      await adminApi.users.createStaff(token, { ...form, email: form.email.trim(), name: form.name.trim() });
      toast.success('Сотрудник добавлен.');
      setCreating(false);
      setForm(EMPTY_STAFF);
      users.reload();
    } catch (err) {
      setFormError(err instanceof ApiError && err.details ? err.details[0]?.message || err.message : err.message);
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-3">Администрирование</p>
          <h1 className="font-serif text-4xl">Пользователи</h1>
          <p className="mt-2 text-sm text-text-muted">Назначайте роли: модератор проверяет заявки и отзывы, администратор управляет всем сайтом.</p>
        </div>
        <Button size="sm" onClick={() => setCreating(true)}>
          Добавить сотрудника
        </Button>
      </div>

      {users.loading && <LoadingBlock />}
      {users.error && <ErrorBlock message="Не удалось загрузить пользователей." onRetry={users.reload} />}
      {!users.loading && !users.error && items.length === 0 && <EmptyBlock>Пользователей пока нет.</EmptyBlock>}

      {items.length > 0 && (
        <div className="surface overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-white/[0.08] text-[11px] uppercase tracking-[0.14em] text-text-muted">
              <tr>
                <th className="px-5 py-4 font-medium">Имя</th>
                <th className="px-5 py-4 font-medium">Email</th>
                <th className="px-5 py-4 font-medium">Роль</th>
                <th className="px-5 py-4 font-medium">Зарегистрирован</th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => {
                const isMe = u.id === me?.id;
                return (
                  <tr key={u.id} className="border-b border-white/[0.05] last:border-0">
                    <td className="px-5 py-4 text-text">{u.name}</td>
                    <td className="px-5 py-4 text-text-muted">{u.email}</td>
                    <td className="px-5 py-4">
                      <select
                        aria-label={`Роль: ${u.name}`}
                        value={u.role}
                        disabled={isMe || busyId === u.id}
                        onChange={(e) => changeRole(u.id, e.target.value)}
                        className={cn(field, 'max-w-[13rem] py-2 text-sm', isMe && 'opacity-60')}
                      >
                        {ROLES.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      {isMe && <p className="mt-1 text-xs text-text-muted">Это вы — роль не меняется.</p>}
                    </td>
                    <td className="px-5 py-4 text-text-muted">{new Date(u.createdAt).toLocaleDateString('ru-RU')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {meta && meta.totalPages > 1 && <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onPage={setPage} />}

      <Modal open={creating} onClose={() => setCreating(false)} title="Новый сотрудник">
        <form onSubmit={submitStaff} noValidate className="flex flex-col gap-5">
          {[
            { name: 'name', label: 'Имя', type: 'text' },
            { name: 'email', label: 'Эл. почта', type: 'email' },
            { name: 'password', label: 'Пароль (не короче 8 символов)', type: 'password' },
          ].map((f) => (
            <div key={f.name} className="flex flex-col gap-2">
              <label htmlFor={`staff-${f.name}`} className="text-[12px] font-medium uppercase tracking-[0.14em] text-text-muted">
                {f.label}
              </label>
              <input id={`staff-${f.name}`} name={f.name} type={f.type} value={form[f.name]} onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} className={field} />
            </div>
          ))}
          <div className="flex flex-col gap-2">
            <label htmlFor="staff-role" className="text-[12px] font-medium uppercase tracking-[0.14em] text-text-muted">
              Роль
            </label>
            <select id="staff-role" name="role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className={field}>
              <option value="MODERATOR">Модератор</option>
              <option value="ADMIN">Администратор</option>
            </select>
          </div>
          {formError && (
            <p role="alert" className="text-sm text-red-400">
              {formError}
            </p>
          )}
          <Button type="submit" size="lg">
            Создать сотрудника
          </Button>
        </form>
      </Modal>
    </div>
  );
}
