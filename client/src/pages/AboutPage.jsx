import PageHero from '../components/ui/PageHero.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import HowWeWork from '../components/home/HowWeWork.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { ABOUT_POINTS, TRUST_BADGES } from '../data/siteContent.js';

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="О компании" title="Проверенные электрики">
        VOLTEX — команда квалифицированных электриков, выполняющих безопасные сертифицированные работы по всей Великобритании.
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:py-20 lg:py-24 lg:grid-cols-2 lg:items-center lg:px-8">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/[0.08]">
            <img src="/images/about/electrician-at-work.jpg" alt="Electrician wiring a fuse board" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-bg/70 to-transparent" />
          </div>
        </Reveal>
        <div className="flex flex-col gap-10">
          <Reveal>
            <p className="font-serif text-7xl text-accent glow-text">10+</p>
            <p className="eyebrow mt-2">Лет опыта</p>
          </Reveal>
          <Reveal delay={100}>
            <p className="text-[15px] leading-relaxed text-text-muted">
              Мы начинали с простой идеи: электромонтаж должен выполняться правильно, объясняться понятно и завершаться
              в срок. Сегодня мы обслуживаем владельцев домов, офисы, магазины и промышленные объекты по одному стандарту.
            </p>
          </Reveal>
          <ul className="flex flex-wrap gap-3">
            {TRUST_BADGES.map((b) => (
              <li key={b.label} className="flex items-center gap-2 rounded-full border border-white/[0.1] px-4 py-2 text-xs uppercase tracking-[0.12em] text-text-muted">
                <Icon name={b.icon} className="h-4 w-4 text-accent" />
                {b.label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-12 lg:px-8" aria-label="Реквизиты компании">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] md:grid-cols-2 xl:grid-cols-4">
          {ABOUT_POINTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 80} className="flex flex-col gap-4 bg-bg-alt p-8">
              <Icon name={p.icon} className="h-6 w-6 text-accent" />
              <h2 className="font-serif text-2xl">{p.title}</h2>
              <p className="text-sm leading-relaxed text-text-muted">{p.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <HowWeWork />
      <CtaBand />
    </>
  );
}
