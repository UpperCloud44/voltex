import PageHero from '../components/ui/PageHero.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { AREAS } from '../data/siteContent.js';

export default function AreasPage() {
  return (
    <>
      <PageHero eyebrow="Регионы работы" title="Где мы работаем">
        Мы работаем по всей России: бытовые, коммерческие и промышленные проекты. Аварийные выезды — 24/7.
      </PageHero>
      <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AREAS.map((area, i) => (
            <Reveal as="li" key={area} delay={(i % 3) * 80} className="surface flex items-center gap-4 p-6 transition hover:border-accent/40">
              <Icon name="pin" className="h-5 w-5 text-accent" />
              <span className="text-[15px] text-text">{area}</span>
            </Reveal>
          ))}
        </ul>
      </section>
      <CtaBand title="Не уверены, что работаем в вашем районе?" />
    </>
  );
}
