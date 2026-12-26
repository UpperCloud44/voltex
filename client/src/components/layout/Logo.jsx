import { Link } from 'react-router-dom';

// VOLTEX wordmark with the bolt mark from the reference.
export default function Logo({ compact = false }) {
  return (
    <Link to="/" className="group flex items-center gap-3" aria-label="VOLTEX home">
      <svg
        viewBox="0 0 24 24"
        className="h-6 w-6 text-accent drop-shadow-[0_0_8px_rgba(255,72,24,0.8)] transition-transform duration-500 group-hover:rotate-12"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M13.5 1.5L4 14h6.5l-1 8.5L20 10h-6.5z" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-serif text-[22px] tracking-[0.12em] text-text">VOLTEX</span>
        {!compact && (
          <span className="mt-1 text-[8px] uppercase tracking-[0.32em] text-text-muted">
            Электромонтаж
          </span>
        )}
      </span>
    </Link>
  );
}
