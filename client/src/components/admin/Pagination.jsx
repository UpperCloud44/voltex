import Button from '../ui/Button.jsx';

export default function Pagination({ page, totalPages, total, onPage }) {
  return (
    <div className="flex flex-col items-center justify-between gap-4 pt-6 text-sm text-text-muted sm:flex-row">
      <span>
        Страница {page} из {totalPages} · всего {total}
      </span>
      <div className="flex gap-3">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Назад
        </Button>
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Далее
        </Button>
      </div>
    </div>
  );
}
