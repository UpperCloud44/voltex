import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import Button from '../ui/Button.jsx';
import { Icon } from '../ui/Icons.jsx';
import { CONTACT, NAV_LINKS } from '../../data/siteContent.js';
import { cn } from '../../utils/cn.js';

// Mobile and tablet menu: a panel that slides in from the right over a dimmed backdrop.
// It is rendered through a portal, so the blurred header cannot clip or reposition it.
export default function MobileMenu({ open, onClose, account }) {
  const [visible, setVisible] = useState(false);

  // Start the slide-in on the next frame, so the closed state is actually painted first.
  useEffect(() => {
    if (!open) {
      setVisible(false);
      return undefined;
    }
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="xl:hidden">
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn('fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm transition-opacity duration-300', visible ? 'opacity-100' : 'opacity-0')}
      />
      <aside
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Меню сайта"
        className={cn(
          'fixed inset-y-0 right-0 z-[70] flex w-[min(88vw,400px)] flex-col overflow-y-auto border-l border-white/[0.08] bg-bg-alt px-7 pb-10 pt-6 shadow-2xl transition-transform duration-500 ease-out',
          visible ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        <div className="flex items-center justify-between">
          <p className="eyebrow text-accent">Меню</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть меню"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-text transition hover:border-accent hover:text-accent"
          >
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Мобильная навигация" className="mt-8 flex flex-col">
          {NAV_LINKS.map((link, i) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                cn('animate-[fadeUp_0.5s_ease-out_both] border-b border-white/[0.06] py-4 font-serif text-3xl', isActive ? 'text-accent' : 'text-text')
              }
              style={{ animationDelay: `${i * 40}ms` }}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <NavLink to={account.to} onClick={onClose} className="mt-6 text-sm text-text-muted hover:text-accent">
          {account.label}
        </NavLink>

        <div className="mt-auto flex flex-col gap-6 pt-10">
          <Button to="/contact#quote" size="lg" className="w-full" arrow>
            Бесплатная оценка
          </Button>
          <a href={CONTACT.phoneHref} className="flex items-center gap-3 text-[15px] text-text transition hover:text-accent">
            <Icon name="phone" className="h-4 w-4 text-accent" />
            {CONTACT.phone}
          </a>
        </div>
      </aside>
    </div>,
    document.body
  );
}
