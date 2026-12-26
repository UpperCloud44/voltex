import { Link } from 'react-router-dom';
import { useQuoteModal } from '../context/QuoteModalContext.jsx';
import PageHero from '../components/ui/PageHero.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Button from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import { EmptyBlock, ErrorBlock, LoadingBlock } from '../components/ui/AsyncState.jsx';
import EmergencyBanner from '../components/home/EmergencyBanner.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { useApi } from '../hooks/useApi.js';
import { contentApi } from '../services/contentApi.js';

export default function ServicesPage() {
  const services = useApi(() => contentApi.getServices(), []);
  const items = services.data?.data ?? [];
  const { openQuote } = useQuoteModal();

  return (
    <>
      <PageHero eyebrow="Наши услуги" title="Комплексные электротехнические решения">
        Бытовые, коммерческие и промышленные электротехнические работы — от одной розетки до монтажа на всём объекте.
      </PageHero>

      <section className="mx-auto grid grid-cols-1 max-w-7xl gap-6 px-5 py-16 md:py-20 lg:py-24 md:grid-cols-2 lg:px-8">
        {services.loading && <div className="md:col-span-2"><LoadingBlock rows={4} /></div>}
        {services.error && <div className="md:col-span-2"><ErrorBlock message="Услуги временно недоступны." onRetry={services.reload} /></div>}
        {!services.loading && !services.error && items.length === 0 && <div className="md:col-span-2"><EmptyBlock>Список услуг сейчас пуст. Загляните позже или свяжитесь с нами напрямую.</EmptyBlock></div>}

        {items.map((s, i) => (
          <Reveal key={s.slug} delay={(i % 2) * 100} className="h-full">
            <article id={s.slug} className="surface group flex h-full scroll-mt-28 flex-col gap-6 p-8 transition duration-500 hover:-translate-y-1 hover:border-accent/40 hover:shadow-glow md:p-10">
              <div className="flex items-center gap-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/[0.1] text-accent transition group-hover:border-accent/60 group-hover:shadow-glow">
                  <Icon name={s.icon} className="h-6 w-6" />
                </span>
                <h2 className="font-serif text-3xl">{s.title}</h2>
              </div>
              <p className="flex-1 text-[15px] leading-relaxed text-text-muted">{s.description}</p>
              <div className="flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-6">
                <Button type="button" onClick={() => openQuote(s.slug)} variant="outline" size="sm">
                  Заказать услугу
                </Button>
                <Link to="/contact" className="text-sm text-text-muted hover:text-accent">
                  Задать вопрос
                </Link>
              </div>
            </article>
          </Reveal>
        ))}
      </section>

      <EmergencyBanner />
      <CtaBand />
    </>
  );
}
