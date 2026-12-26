import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal.jsx';
import { Icon } from '../ui/Icons.jsx';
import { ABOUT_POINTS } from '../../data/siteContent.js';

// "Проверенные электрики" block: photo, years of experience and four credentials.
export default function AboutTeaser() {
  return (
    <section className="mx-auto grid max-w-7xl gap-14 px-5 py-16 md:py-20 lg:py-24 lg:grid-cols-2 lg:items-center lg:px-8" aria-labelledby="about-title">
      <Reveal className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/[0.08]">
          <img
            src="/images/about/electrician-at-work.jpg"
            alt="Электрик VOLTEX монтирует электрощит"
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
        </div>
        <div className="absolute -bottom-6 -right-4 rounded-2xl border border-accent/30 bg-bg/90 px-6 py-5 shadow-glow backdrop-blur md:-right-8">
          <p className="font-serif text-5xl text-accent glow-text">10+</p>
          <p className="eyebrow mt-1 text-[10px]">Лет опыта</p>
        </div>
      </Reveal>

      <div>
        <Reveal>
          <p className="eyebrow mb-4">О компании</p>
          <h2 id="about-title" className="heading text-balance">
            Проверенные электрики
          </h2>
          <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-text-muted">
            VOLTEX — команда квалифицированных электриков, работающих в домах, офисах и на промышленных объектах. Мы
            сочетаем техническую точность с понятной коммуникацией, чтобы каждая работа была безопасной, сертифицированной и выполненной в срок.
          </p>
        </Reveal>

        <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
          {ABOUT_POINTS.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 80} className="flex flex-col gap-3 bg-bg-alt p-6">
              <Icon name={p.icon} className="h-5 w-5 text-accent" />
              <h3 className="text-sm font-medium text-text">{p.title}</h3>
              <p className="text-[13px] leading-relaxed text-text-muted">{p.text}</p>
            </Reveal>
          ))}
        </ul>

        <Reveal delay={200}>
          <Link to="/about" className="group mt-10 inline-flex items-center gap-2 text-sm font-medium text-accent">
            Подробнее о нас
            <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
