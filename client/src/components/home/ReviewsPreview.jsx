import { Link } from 'react-router-dom';
import SectionHeader from '../ui/SectionHeader.jsx';
import ReviewCard from '../reviews/ReviewCard.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Icon } from '../ui/Icons.jsx';
import { ErrorBlock, LoadingBlock } from '../ui/AsyncState.jsx';
import { useApi } from '../../hooks/useApi.js';
import { contentApi } from '../../services/contentApi.js';

export default function ReviewsPreview() {
  const reviews = useApi(() => contentApi.getReviews(), []);
  const items = (reviews.data?.data ?? []).slice(0, 3);
  const average = items.length ? (items.reduce((s, r) => s + r.rating, 0) / items.length).toFixed(1) : null;

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8" aria-labelledby="reviews-title">
      <SectionHeader
        id="reviews-title"
        eyebrow="Отзывы клиентов"
        title="Что говорят наши клиенты"
        aside={
          <Link to="/reviews" className="group inline-flex items-center gap-2 text-sm font-medium text-accent">
            Все отзывы
            <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        }
      >
        {average && (
          <>
            <span className="text-text">Средняя оценка {average} / 5</span> по последним клиентам.
          </>
        )}
      </SectionHeader>

      {reviews.loading && <div className="mt-16"><LoadingBlock rows={3} /></div>}
      {reviews.error && (
        <div className="mt-16">
          <ErrorBlock message="Отзывы временно недоступны." onRetry={reviews.reload} />
        </div>
      )}
      {!reviews.loading && !reviews.error && items.length > 0 && (
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {items.map((r, i) => (
            <Reveal key={r.id} delay={i * 120} className="h-full">
              <ReviewCard review={r} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
