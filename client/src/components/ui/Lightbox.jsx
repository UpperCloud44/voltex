import { useEffect } from 'react';
import { Icon } from './Icons.jsx';

// Full-screen photo viewer with keyboard navigation (Esc, ←, →).
export default function Lightbox({ images, index, onClose, onIndexChange }) {
  const isOpen = index !== null && index !== undefined;
  const count = images.length;

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndexChange((index + 1) % count);
      if (e.key === 'ArrowLeft') onIndexChange((index - 1 + count) % count);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, index, count, onClose, onIndexChange]);

  if (!isOpen) return null;
  const current = images[index];

  const navBtn =
    'absolute top-1/2 -translate-y-1/2 flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-bg/70 text-text transition hover:border-accent hover:text-accent';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.alt}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-bg/95 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <img
        src={current.src}
        alt={current.alt}
        className="max-h-[85vh] max-w-full rounded-xl object-contain shadow-glow-lg"
        onClick={(e) => e.stopPropagation()}
      />
      <button
        type="button"
        aria-label="Закрыть"
        onClick={onClose}
        className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-text hover:border-accent hover:text-accent"
      >
        <Icon name="close" />
      </button>
      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="Предыдущее фото"
            className={cn2(navBtn, 'left-4')}
            onClick={(e) => {
              e.stopPropagation();
              onIndexChange((index - 1 + count) % count);
            }}
          >
            <Icon name="arrow" className="h-5 w-5 rotate-180" />
          </button>
          <button
            type="button"
            aria-label="Следующее фото"
            className={cn2(navBtn, 'right-4')}
            onClick={(e) => {
              e.stopPropagation();
              onIndexChange((index + 1) % count);
            }}
          >
            <Icon name="arrow" className="h-5 w-5" />
          </button>
        </>
      )}
    </div>
  );
}

function cn2(...c) {
  return c.join(' ');
}
