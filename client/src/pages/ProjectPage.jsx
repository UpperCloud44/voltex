import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Reveal from '../components/ui/Reveal.jsx';
import Lightbox from '../components/ui/Lightbox.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { ErrorBlock, LoadingBlock } from '../components/ui/AsyncState.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { useApi } from '../hooks/useApi.js';
import { contentApi } from '../services/contentApi.js';
import { ApiError } from '../services/apiClient.js';

export default function ProjectPage() {
  const { slug } = useParams();
  const project = useApi(() => contentApi.getProject(slug), [slug]);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const close = useCallback(() => setLightboxIndex(null), []);

  if (project.loading) {
    return <div className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8"><LoadingBlock rows={1} /></div>;
  }
  if (project.error) {
    if (project.error instanceof ApiError && project.error.status === 404) return <NotFoundPage />;
    return <div className="mx-auto max-w-3xl px-5 py-16 md:py-20 lg:py-24"><ErrorBlock message="Не удалось загрузить проект." onRetry={project.reload} /></div>;
  }

  const p = project.data.data;
  const photos = [p.image, ...(p.images || [])].filter(Boolean).map((src) => ({ src, alt: p.title }));

  return (
    <>
      <section className="mx-auto grid max-w-7xl gap-12 px-5 pb-16 pt-16 lg:grid-cols-12 lg:items-center lg:px-8 lg:pt-24">
        <Reveal className="lg:col-span-5">
          <Link to="/portfolio" className="group mb-8 inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent">
            <Icon name="arrow" className="h-4 w-4 rotate-180 transition group-hover:-translate-x-1" />
            Назад к портфолио
          </Link>
          <p className="eyebrow mb-4 text-accent">{p.category}</p>
          <h1 className="font-serif text-5xl font-light leading-[1.05] md:text-6xl">{p.title}</h1>
          <p className="mt-8 text-[15px] leading-relaxed text-text-muted">{p.description}</p>
          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/[0.08] pt-8 text-sm">
            <div>
              <dt className="eyebrow mb-2">Местоположение</dt>
              <dd className="text-text">{p.location}</dd>
            </div>
            <div>
              <dt className="eyebrow mb-2">Завершён</dt>
              <dd className="text-text">{p.completedAt ? new Date(`${p.completedAt}T00:00:00`).toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' }) : '—'}</dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={150} className="lg:col-span-7">
          <div className="grid gap-4">
            {photos.map((photo, i) => (
              <button key={photo.src} type="button" onClick={() => setLightboxIndex(i)} className="group relative block overflow-hidden rounded-2xl border border-white/[0.08] text-left" aria-label={`Open photo ${i + 1} of ${photos.length}`}>
                <img src={photo.src} alt={photo.alt} className="aspect-[4/3] w-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
                <span className="absolute bottom-4 right-4 rounded-full border border-white/20 bg-bg/70 px-4 py-2 text-xs uppercase tracking-[0.14em] text-text opacity-0 backdrop-blur transition group-hover:opacity-100">
                  Открыть в полном размере
                </span>
              </button>
            ))}
          </div>
        </Reveal>
      </section>

      <Lightbox images={photos} index={lightboxIndex} onClose={close} onIndexChange={setLightboxIndex} />
      <CtaBand title="Хотите похожий результат в вашем доме?" />
    </>
  );
}
