import SectionHeader from '../ui/SectionHeader.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Icon } from '../ui/Icons.jsx';
import { PROCESS } from '../../data/siteContent.js';

// Four sequential stages connected by a thin line.
export default function HowWeWork() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8" aria-labelledby="process-title">
      <SectionHeader id="process-title" eyebrow="Простой процесс" title="Как мы работаем" />

      <ol className="relative mt-16 grid gap-10 md:grid-cols-2 xl:grid-cols-4">
        <span className="pointer-events-none absolute left-0 right-0 top-7 hidden h-px bg-gradient-to-r from-accent/0 via-accent/40 to-accent/0 xl:block" />
        {PROCESS.map((step, i) => (
          <Reveal as="li" key={step.step} delay={i * 120} className="relative flex flex-col gap-5 pr-6">
            <div className="flex items-center gap-4">
              <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-white/[0.1] bg-bg text-accent shadow-[0_0_0_6px_#050909]">
                <Icon name={step.icon} className="h-6 w-6" />
              </span>
              <span className="font-serif text-3xl text-white/20">{step.step}</span>
            </div>
            <h3 className="font-sans text-[15px] font-medium text-text">{step.title}</h3>
            <p className="text-sm leading-relaxed text-text-muted">{step.text}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
