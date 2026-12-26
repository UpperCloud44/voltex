import { Icon } from '../ui/Icons.jsx';
import { cn } from '../../utils/cn.js';

export function Stars({ rating, className }) {
  return (
    <div className={cn('flex gap-1 text-accent', className)} role="img" aria-label={`Rated ${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Icon
          key={i}
          name="star"
          className={cn('h-4 w-4', i < rating ? 'fill-accent' : 'text-white/15')}
        />
      ))}
    </div>
  );
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function ReviewCard({ review }) {
  return (
    <article className="surface flex h-full flex-col gap-6 p-5 transition sm:p-7 duration-500 hover:-translate-y-1 hover:border-accent/40 hover:shadow-glow">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Stars rating={review.rating} className="shrink-0" />
        <time dateTime={review.date} className="whitespace-nowrap text-[11px] uppercase tracking-[0.14em] text-text-muted">
          {formatDate(review.date)}
        </time>
      </div>
      <p className="flex-1 text-[15px] leading-relaxed text-text">“{review.text}”</p>
      <footer className="flex items-center gap-3 border-t border-white/[0.08] pt-5">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/15 font-serif text-accent">
          {review.author.charAt(0)}
        </span>
        <div>
          <p className="text-sm font-medium text-text">{review.author}</p>
          <p className="text-xs text-text-muted">{review.city}</p>
        </div>
      </footer>
    </article>
  );
}
