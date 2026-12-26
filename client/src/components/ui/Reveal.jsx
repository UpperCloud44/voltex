import { useInView } from '../../hooks/useInView.js';
import { cn } from '../../utils/cn.js';

// Fades and slides its children in when they enter the viewport.
export default function Reveal({ children, delay = 0, className, as: Tag = 'div' }) {
  const [ref, inView] = useInView();
  return (
    <Tag
      ref={ref}
      className={cn('reveal', inView && 'is-visible', className)}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
