import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { Icon } from '../ui/Icons.jsx';
import { CONTACT, NAV_LINKS } from '../../data/siteContent.js';
import { useApi } from '../../hooks/useApi.js';
import { contentApi } from '../../services/contentApi.js';

export default function Footer() {
  const year = new Date().getFullYear();
  const services = useApi(() => contentApi.getServices(), []);

  return (
    <footer className="mt-32 border-t border-white/[0.08] bg-bg-alt/40">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="flex flex-col gap-5">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-text-muted">Надёжные и безопасные электромонтажные услуги для домов и бизнеса по всей Великобритании.</p>
        </div>

        <div>
          <h3 className="eyebrow mb-5">Навигация</h3>
          <ul className="space-y-3 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-text-muted transition hover:text-accent">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-5">Услуги</h3>
          <ul className="space-y-3 text-sm">
            {(services.data?.data ?? []).map((s) => (
              <li key={s.slug}>
                <Link to={`/services#${s.slug}`} className="text-text-muted transition hover:text-accent">
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="eyebrow mb-5">Контакты</h3>
          <ul className="space-y-4 text-sm text-text-muted">
            <li>
              <a href={CONTACT.phoneHref} className="flex items-center gap-3 transition hover:text-accent">
                <Icon name="phone" className="h-4 w-4 text-accent" /> {CONTACT.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-3 transition hover:text-accent">
                <Icon name="mail" className="h-4 w-4 text-accent" /> {CONTACT.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Icon name="clock" className="h-4 w-4 text-accent" /> {CONTACT.hours}
            </li>
          </ul>
        </div>
      </div>

      <div className="divider" />
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-text-muted md:flex-row md:items-center md:justify-between lg:px-8">
        <p>© {year} VOLTEX Electrical Solutions. Все права защищены.</p>
        <p>Регистрация NICEIC · Полная страховка · Реквизиты по запросу</p>
      </div>
    </footer>
  );
}
