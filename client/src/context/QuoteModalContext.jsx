import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import Modal from '../components/ui/Modal.jsx';
import QuoteForm from '../components/contact/QuoteForm.jsx';

const QuoteModalContext = createContext(null);

// Глобальный попап заявки. openQuote(slug) открывает форму с уже выбранной услугой.
export function QuoteModalProvider({ children }) {
  const [serviceSlug, setServiceSlug] = useState(null); // null — попап закрыт
  const openQuote = useCallback((slug = '') => setServiceSlug(slug), []);
  const close = useCallback(() => setServiceSlug(null), []);
  const value = useMemo(() => ({ openQuote }), [openQuote]);

  return (
    <QuoteModalContext.Provider value={value}>
      {children}
      <Modal open={serviceSlug !== null} onClose={close} title="Заявка на услугу" size="lg">
        {serviceSlug !== null && <QuoteForm key={serviceSlug} initialService={serviceSlug} compact />}
      </Modal>
    </QuoteModalContext.Provider>
  );
}

export function useQuoteModal() {
  const ctx = useContext(QuoteModalContext);
  if (!ctx) throw new Error('useQuoteModal должен использоваться внутри QuoteModalProvider');
  return ctx;
}
