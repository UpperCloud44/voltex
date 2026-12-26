import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import Logo from './Logo.jsx';
import Button from '../ui/Button.jsx';
import { Icon } from '../ui/Icons.jsx';
import { NAV_LINKS } from '../../data/siteContent.js';
import { cn } from '../../utils/cn.js';
import { useAuth } from '../../context/AuthContext.jsx';
import MobileMenu from './MobileMenu.jsx';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { status, isStaff } = useAuth();
  const account = status === 'authenticated' ? { to: isStaff ? '/admin' : '/account', label: isStaff ? 'Админка' : 'Кабинет' } : { to: '/login', label: 'Войти' };

  // Compact, blurred header after the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Закрывает мобильное меню on navigation and on Escape; lock body scroll while open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-500',
        scrolled ? 'border-b border-white/[0.06] bg-bg/85 backdrop-blur-md' : 'border-b border-transparent'
      )}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-5 lg:px-8">
        <Logo />

        <nav aria-label="Основная навигация" className="hidden items-center gap-6 xl:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) => cn('nav-link', isActive && 'active')}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <NavLink to={account.to} className="hidden text-sm text-text-muted hover:text-accent md:inline-block">
            {account.label}
          </NavLink>
          <Button to="/contact#quote" variant="outline" size="sm" className="hidden md:inline-flex">
            Бесплатная оценка
          </Button>
          <button
            type="button"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-text transition hover:border-accent hover:text-accent xl:hidden"
          >
            <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" />
          </button>
        </div>
      </div>

      <MobileMenu open={open} onClose={() => setOpen(false)} account={account} />
    </header>
  );
}
