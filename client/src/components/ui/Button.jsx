import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn.js';
import { Icon } from './Icons.jsx';

const VARIANTS = {
  primary: 'bg-accent text-bg hover:bg-[#ff7d3d] btn-glow',
  outline:
    'border border-accent/70 text-accent hover:bg-accent/10 hover:border-accent hover:shadow-glow btn-glow',
  ghost: 'text-text hover:text-accent',
};

const SIZES = {
  sm: 'h-10 px-5 text-[13px]',
  md: 'h-12 px-7 text-sm',
  lg: 'h-14 px-9 text-[15px]',
};

// Renders a router Link (`to`), an anchor (`href`) or a native button, depending on props.
export default function Button({
  to,
  href,
  variant = 'primary',
  size = 'md',
  arrow = false,
  className,
  children,
  ...rest
}) {
  const classes = cn(
    'group inline-flex select-none items-center justify-center gap-2.5 rounded-full font-medium tracking-wide',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className
  );
  const content = (
    <>
      {children}
      {arrow && (
        <Icon
          name="arrow"
          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
        />
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  );
}
