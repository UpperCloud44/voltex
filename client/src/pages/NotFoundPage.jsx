import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';

export default function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center gap-8 px-5 text-center">
      <Reveal>
        <p className="font-serif text-[120px] font-light leading-none text-accent/80 glow-text">404</p>
        <h1 className="mt-4 font-serif text-4xl">This circuit is dead</h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-text-muted">
          Страница не существует или была перемещена.
        </p>
        <div className="mt-10">
          <Button to="/" arrow>
            На главную
          </Button>
        </div>
      </Reveal>
    </section>
  );
}
