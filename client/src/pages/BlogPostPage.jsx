import { Link, useParams } from 'react-router-dom';
import Reveal from '../components/ui/Reveal.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';
import { ErrorBlock, LoadingBlock } from '../components/ui/AsyncState.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { useApi } from '../hooks/useApi.js';
import { contentApi } from '../services/contentApi.js';
import { ApiError } from '../services/apiClient.js';

const formatDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

export default function BlogPostPage() {
  const { slug } = useParams();
  const article = useApi(() => contentApi.getArticle(slug), [slug]);

  if (article.loading) {
    return <div className="mx-auto max-w-3xl px-5 py-16 md:py-20 lg:py-24"><LoadingBlock rows={2} /></div>;
  }
  if (article.error) {
    if (article.error instanceof ApiError && article.error.status === 404) return <NotFoundPage />;
    return <div className="mx-auto max-w-3xl px-5 py-16 md:py-20 lg:py-24"><ErrorBlock message="Не удалось загрузить статью." onRetry={article.reload} /></div>;
  }

  const a = article.data.data;

  return (
    <>
      <article className="mx-auto max-w-3xl px-5 pb-16 pt-16 lg:pt-24">
        <Reveal>
          <Link to="/blog" className="group mb-8 inline-flex items-center gap-2 text-sm text-text-muted hover:text-accent">
            <Icon name="arrow" className="h-4 w-4 rotate-180 transition group-hover:-translate-x-1" />
            Назад к блогу
          </Link>
          <time dateTime={a.date} className="eyebrow mb-4 block text-accent">
            {formatDate(a.date)}
          </time>
          <h1 className="font-serif text-4xl font-light leading-[1.1] md:text-5xl">{a.title}</h1>
          <p className="mt-8 text-lg leading-relaxed text-text-muted">{a.excerpt}</p>
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-12 space-y-6 border-t border-white/[0.08] pt-10 text-[16px] leading-relaxed text-text">
            {a.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>
      </article>
      <CtaBand title="Нужна консультация по вашему объекту?" />
    </>
  );
}
