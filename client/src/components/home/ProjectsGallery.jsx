import { Link } from 'react-router-dom';
import SectionHeader from '../ui/SectionHeader.jsx';
import Reveal from '../ui/Reveal.jsx';
import { Icon } from '../ui/Icons.jsx';
import { ErrorBlock } from '../ui/AsyncState.jsx';
import { useApi } from '../../hooks/useApi.js';
import { contentApi } from '../../services/contentApi.js';

// Portfolio teaser loaded from the API: photos with hover zoom and a caption that slides up.
export default function ProjectsGallery({ limit, showAllLink = true }) {
  const projects = useApi(() => contentApi.getProjects(), []);
  const all = projects.data?.data ?? [];
  const items = limit ? all.slice(0, limit) : all;

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8" aria-labelledby="projects-title">
      <SectionHeader
        id="projects-title"
        eyebrow="Наши работы"
        title="Последние проекты"
        aside={
          showAllLink && (
            <Link to="/portfolio" className="group inline-flex items-center gap-2 text-sm font-medium text-accent">
              Всё портфолио
              <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          )
        }
      />

      {projects.error && (
        <div className="mt-16">
          <ErrorBlock message="Проекты временно недоступны." onRetry={projects.reload} />
        </div>
      )}

      <div className="mt-16 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {projects.loading &&
          Array.from({ length: 4 }, (_, i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl border border-white/[0.06] bg-bg-alt/60 xl:aspect-[3/4]" />)}

        {items.map((project, i) => (
          <Reveal key={project.slug} delay={i * 100}>
            <Link
              to={`/portfolio/${project.slug}`}
              className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-white/[0.08] bg-bg-alt xl:aspect-[3/4]"
            >
              <img src={project.image} alt={project.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent opacity-90" />
              <div className="absolute inset-x-0 bottom-0 translate-y-2 p-6 transition-transform duration-500 group-hover:translate-y-0">
                <p className="eyebrow mb-2 text-accent">{project.category}</p>
                <h3 className="font-serif text-2xl leading-tight text-text">{project.title}</h3>
                <p className="mt-2 text-xs text-text-muted opacity-0 transition-opacity duration-500 group-hover:opacity-100">{project.location}</p>
              </div>
              <span className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-transparent transition group-hover:shadow-glow group-hover:ring-accent/40" />
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
