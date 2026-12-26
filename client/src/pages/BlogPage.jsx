import { Link } from 'react-router-dom';
import PageHero from '../components/ui/PageHero.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Button from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import { ErrorBlock, LoadingBlock } from '../components/ui/AsyncState.jsx';
import { useApi } from '../hooks/useApi.js';
import { contentApi } from '../services/contentApi.js';

const formatDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });

// Articles come from the API. Empty state is shown only when the server returns no published articles.
export default function BlogPage() {
  const articles = useApi(() => contentApi.getArticles(), []);
  const items = articles.data?.data ?? [];

  return (
    <>
      <PageHero eyebrow="Блог" title="Полезные статьи об электрике">
        Практические руководства по проводке, безопасности и энергии для домов и бизнеса.
      </PageHero>
      <section className="mx-auto max-w-7xl px-5 py-16 md:py-20 lg:py-24 lg:px-8">
        {articles.loading && <LoadingBlock rows={3} />}
        {articles.error && <ErrorBlock message="Не удалось загрузить статьи." onRetry={articles.reload} />}

        {!articles.loading && !articles.error && items.length === 0 && (
          <Reveal>
            <div className="surface flex flex-col items-start gap-6 p-10 md:p-14">
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/50 text-accent">
                <Icon name="doc" className="h-7 w-7" />
              </span>
              <h2 className="font-serif text-3xl">Статьи пока не опубликованы</h2>
              <p className="max-w-lg text-[15px] leading-relaxed text-text-muted">
                Первые руководства уже готовятся. А пока, если у вас есть вопрос о вашей установке, наши электрики с радостью помогут.
              </p>
              <Button to="/contact#quote" variant="outline">
                Спросить электрика
              </Button>
            </div>
          </Reveal>
        )}

        {items.length > 0 && (
          <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {items.map((article, i) => (
              <Reveal as="li" key={article.slug} delay={(i % 3) * 80}>
                <Link
                  to={`/blog/${article.slug}`}
                  className="group flex h-full flex-col gap-5 rounded-2xl border border-white/[0.08] bg-bg-alt/60 p-8 transition-all duration-500 hover:-translate-y-1 hover:border-accent/50 hover:shadow-glow"
                >
                  <time dateTime={article.date} className="eyebrow text-accent">
                    {formatDate(article.date)}
                  </time>
                  <h2 className="font-serif text-2xl leading-snug">{article.title}</h2>
                  <p className="text-[15px] leading-relaxed text-text-muted">{article.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-accent">
                    Читать статью
                    <Icon name="arrow" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
