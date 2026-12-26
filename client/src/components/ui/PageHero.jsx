import Reveal from './Reveal.jsx';

// Compact hero used on inner pages, echoing the home hero typography.
export default function PageHero({ eyebrow, title, children }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-white/[0.08]">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(255,72,24,0.14),transparent_55%)]" />
      <div className="mx-auto max-w-7xl px-5 pb-14 pt-14 md:pb-20 md:pt-20 lg:px-8 lg:pb-28 lg:pt-28">
        <Reveal>
          <p className="eyebrow mb-6">{eyebrow}</p>
        </Reveal>
        <Reveal delay={100}>
          <h1 className="font-serif text-[42px] font-light leading-[1.05] tracking-tight min-[400px]:text-5xl md:text-7xl">{title}</h1>
        </Reveal>
        {children && (
          <Reveal delay={200}>
            <div className="mt-8 max-w-2xl text-[15px] leading-relaxed text-text-muted">{children}</div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
