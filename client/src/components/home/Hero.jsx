import { useEffect, useLayoutEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';
import Button from '../ui/Button.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Icon } from '../ui/Icons.jsx';
import Lamp from './Lamp.jsx';
import LightningBolts from './LightningBolts.jsx';
import { CONTACT, TRUST_BADGES } from '../../data/siteContent.js';

export default function Hero() {
  const lampRef = useRef(null);
  const sectionRef = useRef(null);
  const cableRef = useRef(null);

  // Провод лампы тянется от самого верха страницы до патрона. Координаты считаются по размеру лампы
  // и пересчитываются при изменении окна. Высота патрона в SVG — 116 из 560 единиц viewBox.
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const cable = cableRef.current;
    if (!section || !cable) return undefined;
    const CAP_TOP = 116 / 560;

    const place = () => {
      const svg = lampRef.current?.querySelector('svg');
      if (!svg) return;
      const s = section.getBoundingClientRect();
      const v = svg.getBoundingClientRect();
      const pageTop = -(s.top + window.scrollY); // верх страницы в координатах секции
      const capTop = v.top - s.top + v.height * CAP_TOP;
      cable.style.left = `${v.left - s.left + v.width / 2}px`;
      cable.style.top = `${pageTop}px`;
      cable.style.height = `${capTop - pageTop}px`;
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(section);
    if (lampRef.current) ro.observe(lampRef.current);
    window.addEventListener('resize', place);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', place);
    };
  }, []);

  // Вход: лампа «включается» с мерцанием, заголовок и список преимуществ появляются по очереди.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lamp = lampRef.current;
    const anims = [
      animate(lamp, { opacity: [0, 0.35, 0.1, 1], scale: [0.94, 1], duration: 1600, ease: 'outQuad' }),
      animate('#hero-title', { opacity: [0, 1], translateY: [28, 0], duration: 1100, delay: 150, ease: 'outExpo' }),
      animate('[data-hero-list] > li', { opacity: [0, 1], translateY: [14, 0], delay: stagger(90, { start: 500 }), duration: 700, ease: 'outQuad' }),
    ];
    return () => anims.forEach((a) => a.revert?.());
  }, []);

  return (
    <section ref={sectionRef} className="relative isolate overflow-x-clip" aria-labelledby="hero-title">
      <div
        ref={cableRef}
        aria-hidden="true"
        className="pointer-events-none absolute z-0 block w-[4px] -translate-x-1/2 rounded-full bg-accent shadow-[0_0_12px_rgba(255,106,36,0.9)]"
      />
      {/* Oversized watermark, as in the reference */}
      <p
        aria-hidden="true"
        className="pointer-events-none absolute right-[-4%] top-24 select-none font-serif text-[18vw] leading-none tracking-widest text-white/[0.025]"
      >
        ТОК
      </p>

      <LightningBolts />

      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-7xl grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-center gap-x-4 gap-y-10 px-5 py-12 md:grid-cols-2 md:gap-6 md:py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
        {/* Left column */}
        <div className="relative z-10 min-w-0 md:col-span-1 lg:col-span-6">
          <Reveal>
            <p className="eyebrow mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] tracking-[0.28em]">
              <span>Для дома</span>
              <span className="text-accent/70">/</span>
              <span>Коммерческие</span>
              <span className="text-accent/70">/</span>
              <span>Промышленные</span>
            </p>
          </Reveal>

          <Reveal delay={100}>
            <h1
              id="hero-title"
              className="font-serif text-[36px] font-light leading-[1.02] tracking-tight text-text min-[400px]:text-[42px] sm:text-[56px] md:text-[52px] lg:text-[72px] xl:text-[92px]"
            >
              Энергия
              <span className="block italic text-accent glow-text">для светлого</span>
              будущего
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-8 max-w-md text-[15px] leading-relaxed text-text-muted">
              Безопасные, надёжные и профессиональные электромонтажные услуги для домов и бизнеса по всей Великобритании.
            </p>
          </Reveal>

          <Reveal delay={300} className="mt-10 flex flex-wrap items-center gap-4">
            <Button to="/contact#quote" size="lg" arrow>
              Бесплатная оценка
            </Button>
            <Button href={CONTACT.phoneHref} variant="ghost" size="md" className="pl-2">
              <Icon name="phone" className="h-4 w-4 text-accent" />
              <span className="underline decoration-accent/50 underline-offset-8">Позвонить</span>
            </Button>
          </Reveal>

        </div>

        {/* Right column: the lamp is the central visual of the first screen */}
        <div className="relative min-w-0 md:col-span-1 lg:col-span-6">
          <Reveal delay={150} className="relative h-[170px] sm:h-[260px] md:h-[300px] lg:h-[640px]">
            <div ref={lampRef} className="h-full">
              <Lamp className="h-full" />
            </div>
          </Reveal>

          {/* Vertical tagline on the right edge */}
          <div className="absolute right-0 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.35em] text-text-muted xl:flex">
            <span className="[writing-mode:vertical-rl]">Идеи · Сила · Люди</span>
            <span className="h-16 w-px bg-white/15" />
            <span className="h-2 w-2 rounded-full border border-accent" />
          </div>
        </div>
        {/* Trust badges span the full width on phones and sit under the left column from tablet up */}
        <Reveal delay={400} className="col-span-2 md:col-span-1 lg:col-span-6">
            <ul data-hero-list className="mt-4 grid w-full grid-cols-2 gap-x-6 gap-y-6 border-t border-white/[0.08] pt-8 md:mt-6 lg:grid-cols-4 lg:gap-x-6">
              {TRUST_BADGES.map((b) => (
                <li key={b.label} className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-text-muted">
                  <Icon name={b.icon} className="h-4 w-4 shrink-0 text-accent" />
                  {b.label}
                </li>
              ))}
            </ul>
          </Reveal>
      </div>
    </section>
  );
}
