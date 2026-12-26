import Button from './Button.jsx';

// Shared loading / error / empty states for data-driven sections.
export function LoadingBlock({ label = 'Загрузка…', rows = 3 }) {
  return (
    <div role="status" aria-label={label} className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-40 animate-pulse rounded-2xl border border-white/[0.06] bg-bg-alt/60" />
      ))}
    </div>
  );
}

export function ErrorBlock({ message = 'Не удалось загрузить содержимое.', onRetry }) {
  return (
    <div role="alert" className="surface flex flex-col items-start gap-4 p-6 text-sm text-text-muted">
      <p>{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Попробовать снова
        </Button>
      )}
    </div>
  );
}

export function EmptyBlock({ children }) {
  return <p className="surface p-6 text-sm text-text-muted">{children}</p>;
}
