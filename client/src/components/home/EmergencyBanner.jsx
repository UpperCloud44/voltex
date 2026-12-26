import Button from '../ui/Button.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Icon } from '../ui/Icons.jsx';
import { CONTACT } from '../../data/siteContent.js';

// Contrasting emergency block: a warm, lit panel with the 24/7 call-to-action.
export default function EmergencyBanner() {
  return (
    <section className="mx-auto max-w-7xl px-5 lg:px-8" aria-labelledby="emergency-title">
      <Reveal>
        <div className="relative flex flex-col gap-8 overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-r from-bg-alt via-[#0E1515] to-bg-alt p-8 md:flex-row md:items-center md:justify-between md:p-12">
          <div className="pointer-events-none absolute -left-16 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl" />

          <div className="relative flex items-center gap-6 md:gap-8">
            <span className="animate-siren relative flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-accent/50 bg-bg text-accent md:h-20 md:w-20">
              <Icon name="siren" className="h-8 w-8 md:h-9 md:w-9" />
            </span>
            <div>
              <p className="eyebrow mb-3 text-accent">24/7 Аварийная линия Electrician</p>
              <h2 id="emergency-title" className="font-serif text-3xl text-text md:text-4xl">
                Нужна срочная помощь?
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-text-muted">
                Мы работаем 24/7 и выезжаем по всей Великобритании: отключения питания, искрящие розетки и выбивающие автоматы.
              </p>
            </div>
          </div>

          <div className="relative flex flex-col items-start gap-4 md:items-end">
            <Button href={CONTACT.phoneHref} size="lg">
              <Icon name="phone" className="h-4 w-4" />
              {CONTACT.emergencyLabel}
            </Button>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.16em] text-text-muted">
              <span>Быстрый выезд</span>
              <span>Надёжная работа</span>
              <span>Безопасность прежде всего</span>
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
