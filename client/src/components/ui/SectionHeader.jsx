import Reveal from './Reveal.jsx';
import { cn } from '../../utils/cn.js';

// Shared section heading: small uppercase eyebrow, large serif title, optional side content.
export default function SectionHeader({ eyebrow, title, children, aside, className, id }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        className
      )}
    >
      <Reveal className="max-w-2xl">
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h2 id={id} className="heading text-balance">
          {title}
        </h2>
        {children && <div className="mt-4 text-[15px] leading-relaxed text-text-muted">{children}</div>}
      </Reveal>
      {aside && <Reveal delay={150}>{aside}</Reveal>}
    </div>
  );
}
