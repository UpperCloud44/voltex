import { cn } from '../../utils/cn.js';

export const REQUEST_STATUSES = [
  { value: 'NEW', label: 'Новая' },
  { value: 'IN_PROGRESS', label: 'В работе' },
  { value: 'COMPLETED', label: 'Завершён' },
  { value: 'CANCELLED', label: 'Отменена' },
];

const TONE = {
  NEW: 'border-accent/60 text-accent',
  IN_PROGRESS: 'border-amber-400/50 text-amber-300',
  COMPLETED: 'border-emerald-400/50 text-emerald-300',
  CANCELLED: 'border-white/20 text-text-muted',
};

export default function StatusBadge({ status }) {
  const label = REQUEST_STATUSES.find((s) => s.value === status)?.label ?? status;
  return (
    <span className={cn('inline-flex items-center rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.12em]', TONE[status])}>
      {label}
    </span>
  );
}
