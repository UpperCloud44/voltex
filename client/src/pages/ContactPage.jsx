import PageHero from '../components/ui/PageHero.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import { Icon } from '../components/ui/Icons.jsx';
import QuoteForm from '../components/contact/QuoteForm.jsx';
import { CONTACT } from '../data/siteContent.js';

export default function ContactPage() {
  const items = [
    { icon: 'phone', label: 'Телефон', value: CONTACT.phone, href: CONTACT.phoneHref },
    { icon: 'mail', label: 'Эл. почта', value: CONTACT.email, href: `mailto:${CONTACT.email}` },
    { icon: 'clock', label: 'Аварийная линия', value: CONTACT.hours },
    { icon: 'map', label: 'Регион работы', value: 'По всей Великобритании' },
  ];

  return (
    <>
      <PageHero eyebrow="Контакты" title="Обсудим ваш проект">
        Отправьте заявку — ответим в течение одного рабочего дня. По срочным вопросам звоните в любое время.
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:py-20 lg:py-24 lg:grid-cols-12 lg:px-8">
        <Reveal className="lg:col-span-4">
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              const content = (
                <>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.1] text-accent">
                    <Icon name={item.icon} className="h-5 w-5" />
                  </span>
                  <span className="flex flex-col">
                    <span className="eyebrow mb-1 text-[10px]">{item.label}</span>
                    <span className="text-[15px] text-text">{item.value}</span>
                  </span>
                </>
              );
              return (
                <li key={item.label} className="surface p-5">
                  {item.href ? (
                    <a href={item.href} className="flex items-center gap-4 transition hover:text-accent">
                      {content}
                    </a>
                  ) : (
                    <div className="flex items-center gap-4">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>

        <Reveal delay={120} className="scroll-mt-28 lg:col-span-8" >
          <div id="quote" className="scroll-mt-28">
            <h2 className="heading mb-8 text-3xl md:text-4xl">Запросить оценку</h2>
            <QuoteForm />
          </div>
        </Reveal>
      </section>
    </>
  );
}
