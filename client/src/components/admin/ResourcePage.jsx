import { useCallback, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import { adminApi } from '../../services/adminApi.js';
import { ApiError } from '../../services/apiClient.js';
import { useToast } from '../../context/ToastContext.jsx';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../ui/AsyncState.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import ImageUploadField from './ImageUploadField.jsx';
import { cn } from '../../utils/cn.js';

const INPUT = 'w-full rounded-xl border border-white/[0.12] bg-bg/60 px-4 py-3 text-[15px] text-text placeholder:text-text-muted/50 focus:border-accent focus:outline-none focus:shadow-glow';

// Generic CRUD screen driven by a config: columns for the table, fields for the form.
export default function ResourcePage({ title, resource, columns, fields, emptyText, newLabel, description }) {
  const { token } = useAuth();
  const toast = useToast();
  const list = useApi(() => resource.list(token), [token]);

  const [editing, setEditing] = useState(null); // null = closed, {} = new, record = edit
  const [pendingDelete, setPendingDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const records = list.data?.data ?? [];

  const remove = async () => {
    setBusy(true);
    try {
      await resource.remove(token, pendingDelete.id);
      toast.success('Deleted.');
      setPendingDelete(null);
      list.reload();
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Не удалось удалить. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-4xl">{title}</h1>
          {description && <p className="mt-2 text-sm text-text-muted">{description}</p>}
        </div>
        <Button size="md" onClick={() => setEditing({})}>
          {newLabel}
        </Button>
      </div>

      {list.loading && <LoadingBlock rows={2} />}
      {list.error && <ErrorBlock message={list.error.message} onRetry={list.reload} />}
      {!list.loading && !list.error && records.length === 0 && <EmptyBlock>{emptyText}</EmptyBlock>}

      {!list.loading && !list.error && records.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-bg-alt text-[11px] uppercase tracking-[0.14em] text-text-muted">
              <tr>
                {columns.map((c) => (
                  <th key={c.key} className="px-5 py-4 font-medium">
                    {c.label}
                  </th>
                ))}
                <th className="px-5 py-4 text-right font-medium">Действия</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-t border-white/[0.06] hover:bg-white/[0.02]">
                  {columns.map((c) => (
                    <td key={c.key} className={cn('px-5 py-4 align-top', c.className)}>
                      {c.render ? c.render(r) : String(r[c.key] ?? '—')}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    <button type="button" onClick={() => setEditing(r)} className="mr-4 text-accent hover:underline">
                      Изменить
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
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? `Изменить ${title.toLowerCase()}` : `Новая ${title.toLowerCase()}`} size="lg">
        {editing !== null && (
          <ResourceForm
            key={editing.id ?? 'new'}
            token={token}
            fields={fields}
            record={editing.id ? editing : null}
            resource={resource}
            onSaved={() => {
              setEditing(null);
              toast.success('Сохранено.');
              list.reload();
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Удалить запись?"
        message="Действие нельзя отменить. Записи, связанные с другими данными, удалить нельзя."
        busy={busy}
        onCancel={() => setPendingDelete(null)}
        onConfirm={remove}
      />
    </div>
  );
}

function initialValues(fields, record) {
  const values = {};
  for (const f of fields) {
    const raw = record?.[f.name];
    if (f.type === 'checkbox') values[f.name] = record ? !!raw : f.default ?? true;
    else if (raw === null || raw === undefined) values[f.name] = f.default ?? '';
    else values[f.name] = String(raw);
  }
  return values;
}

function ResourceForm({ token, fields, record, resource, onSaved }) {
  const [values, setValues] = useState(() => initialValues(fields, record));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  const set = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    const body = {};
    for (const f of fields) {
      const v = values[f.name];
      if (f.type === 'checkbox') body[f.name] = !!v;
      else if (f.type === 'number') body[f.name] = v === '' ? undefined : Number(v);
      else if (f.optional && (v === '' || v === null)) body[f.name] = null;
      else if (v === '' && !f.required) continue;
      else body[f.name] = v;
    }
    try {
      if (record) await resource.update(token, record.id, body);
      else await resource.create(token, body);
      onSaved();
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && Array.isArray(err.details)) {
        const map = {};
        err.details.forEach((d) => (map[d.field] = d.message));
        setErrors(map);
        setFormError('Исправьте подсвеченные поля.');
      } else {
        setFormError(err.message || 'Не удалось сохранить. Попробуйте ещё раз.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="grid gap-6 md:grid-cols-2">
      {fields.map((f) => (
        <div key={f.name} className={cn('flex flex-col gap-2', f.wide && 'md:col-span-2')}>
          {f.type !== 'checkbox' && (
            <label htmlFor={`f-${f.name}`} className="text-[12px] font-medium uppercase tracking-[0.14em] text-text-muted">
              {f.label}
              {f.required && <span className="text-accent"> *</span>}
            </label>
          )}

          {f.type === 'textarea' && (
            <textarea id={`f-${f.name}`} rows={4} className={INPUT} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} aria-invalid={!!errors[f.name]} />
          )}
          {(f.type === 'text' || f.type === 'number' || f.type === 'date') && (
            <input
              id={`f-${f.name}`}
              type={f.type}
              min={f.min}
              max={f.max}
              placeholder={f.placeholder}
              className={INPUT}
              value={values[f.name]}
              onChange={(e) => set(f.name, e.target.value)}
              aria-invalid={!!errors[f.name]}
            />
          )}
          {f.type === 'select' && (
            <select id={`f-${f.name}`} className={INPUT} value={values[f.name]} onChange={(e) => set(f.name, e.target.value)} aria-invalid={!!errors[f.name]}>
              {!f.required && <option value="">—</option>}
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
          {f.type === 'checkbox' && (
            <label className="flex items-center gap-3 text-sm text-text">
              <input type="checkbox" checked={!!values[f.name]} onChange={(e) => set(f.name, e.target.checked)} className="h-4 w-4 accent-[#FF6A24]" />
              {f.label}
            </label>
          )}
          {f.type === 'image' && <ImageUploadField token={token} value={values[f.name]} onChange={(v) => set(f.name, v)} error={errors[f.name]} />}

          {f.help && !errors[f.name] && <p className="text-xs text-text-muted/80">{f.help}</p>}
          {errors[f.name] && f.type !== 'image' && (
            <p role="alert" className="text-xs text-red-400">
              {errors[f.name]}
            </p>
          )}
        </div>
      ))}

      {formError && (
        <p role="alert" className="md:col-span-2 text-sm text-red-400">
          {formError}
        </p>
      )}

      <div className="flex justify-end gap-3 md:col-span-2">
        <Button type="submit" disabled={saving}>
          {saving ? 'Сохранение…' : 'Сохранить'}
        </Button>
      </div>
    </form>
  );
}
