import PageHero from '../components/ui/PageHero.jsx';
import ReviewCard from '../components/reviews/ReviewCard.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/ui/AsyncState.jsx';
import { useApi } from '../hooks/useApi.js';
import { contentApi } from '../services/contentApi.js';

export default function ReviewsPage() {
  const reviews = useApi(() => contentApi.getReviews(), []);
  const items = reviews.data?.data ?? [];
  const average = items.length ? (items.reduce((s, r) => s + r.rating, 0) / items.length).toFixed(1) : null;

  return (
    <>
      <PageHero eyebrow="Отзывы" title="Что говорят наши клиенты">
        {average ? (
          <>
            Средняя оценка <span className="text-text">{average} / 5</span> from {items.length} published reviews. Newest first.
          </>
        ) : (
          'Отзывы владельцев домов и компаний, с которыми мы работали.'
        )}
      </PageHero>

      <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8">
        {reviews.loading && <LoadingBlock rows={3} />}
        {reviews.error && <ErrorBlock message="Отзывы временно недоступны." onRetry={reviews.reload} />}
        {!reviews.loading && !reviews.error && items.length === 0 && <EmptyBlock>Отзывов пока нет.</EmptyBlock>}
        {items.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {items.map((r, i) => (
              <Reveal key={r.id} delay={(i % 3) * 100} className="h-full">
                <ReviewCard review={r} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
      <CtaBand title="Был хороший опыт? Или есть задача?" />
    </>
  );
}
