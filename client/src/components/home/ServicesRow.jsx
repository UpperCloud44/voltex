import { Link } from 'react-router-dom';
import SectionHeader from '../ui/SectionHeader.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Icon } from '../ui/Icons.jsx';
import { ErrorBlock } from '../ui/AsyncState.jsx';
import { useApi } from '../../hooks/useApi.js';
import { contentApi } from '../../services/contentApi.js';
import { useQuoteModal } from '../../context/QuoteModalContext.jsx';

// Six service cards in a row, loaded from the API. On hover the icon glows and the card lifts.
export default function ServicesRow({ showAllLink = true }) {
  const services = useApi(() => contentApi.getServices(), []);
  const items = services.data?.data ?? [];
  const { openQuote } = useQuoteModal();

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8" aria-labelledby="services-title">
      <SectionHeader
        id="services-title"
        eyebrow="Наши услуги"
        title="Комплексные электротехнические решения"
        aside={
          <div className="flex max-w-xs flex-col items-start gap-4 md:items-end">
            <p className="text-sm leading-relaxed text-text-muted md:text-right">
              От мелкого ремонта до полного монтажа — выполняем безопасные работы по нормам с вниманием к деталям.
            </p>
            {showAllLink && (
              <Link to="/services" className="group inline-flex items-center gap-2 text-sm font-medium text-accent">
                Все услуги
                <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            )}
          </div>
        }
      />

      {services.error && (
        <div className="mt-16">
          <ErrorBlock message="Услуги временно недоступны." onRetry={services.reload} />
        </div>
      )}

      {!services.loading && !services.error && items.length === 0 && (
        <p className="mt-16 text-center text-sm text-text-muted">Список услуг сейчас пуст. Загляните позже или свяжитесь с нами напрямую.</p>
      )}

      <div className="mt-16 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-4 md:grid-cols-[repeat(3,minmax(0,1fr))] xl:grid-cols-[repeat(6,minmax(0,1fr))]">
        {services.loading &&
          Array.from({ length: 6 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl border border-white/[0.06] bg-bg-alt/60" />)}

        {items.map((service, i) => (
          <Reveal key={service.slug} delay={i * 80} className="h-full">
            <button
              type="button"
              onClick={() => openQuote(service.slug)}
              aria-label={`Оставить заявку: ${service.title}`}
              className="group relative flex h-full w-full min-w-0 flex-col items-center gap-6 overflow-hidden rounded-2xl border border-white/[0.08] bg-bg-alt/60 px-3 py-8 text-center sm:px-5 sm:py-10 transition-all duration-500 hover:-translate-y-1.5 hover:border-accent/50 hover:bg-bg-alt hover:shadow-glow"
            >
              <span className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/[0.08] text-accent transition-all duration-500 group-hover:scale-110 group-hover:border-accent/60 group-hover:shadow-glow">
                <Icon name={service.icon} className="h-7 w-7 transition-transform duration-500 group-hover:-rotate-3 group-hover:drop-shadow-[0_0_8px_rgba(255,72,24,0.9)]" />
              </span>
              <span className="flex min-h-[3.5rem] items-center justify-center break-words text-[13px] font-medium leading-snug tracking-wide text-text">{service.title}</span>
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
