import Button from './Button.jsx';
import Reveal from './Reveal.jsx';
import { CONTACT } from '../../data/siteContent.js';

// Closing call-to-action used at the bottom of most pages.
export default function CtaBand({ title = 'Готовы к вашему следующему проекту?' }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-bg-alt px-8 py-16 text-center md:px-16">
          <div className="pointer-events-none absolute left-1/2 top-0 h-64 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20 blur-3xl" />
          <h2 className="relative font-serif text-4xl text-text md:text-5xl">{title}</h2>
          <p className="relative mx-auto mt-5 max-w-xl text-sm leading-relaxed text-text-muted">
            Расскажите, что нужно. Мы оценим работу на месте и пришлём понятную смету с фиксированной ценой.
          </p>
          <div className="relative mt-10 flex flex-wrap justify-center gap-4">
            <Button to="/contact#quote" size="lg" arrow>
              Бесплатная оценка
            </Button>
            <Button href={CONTACT.phoneHref} variant="outline" size="lg">
              {CONTACT.phone}
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
