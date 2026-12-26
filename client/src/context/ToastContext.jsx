import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Icon } from '../components/ui/Icons.jsx';

const ToastContext = createContext(null);

const TONES = {
  success: { icon: 'check', cls: 'border-accent/60' },
  error: { icon: 'alert', cls: 'border-red-500/60' },
  info: { icon: 'bolt', cls: 'border-white/20' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback(
    (message, { type = 'info', duration = 5000 } = {}) => {
      const id = nextId.current++;
      setToasts((list) => [...list, { id, message, type }]);
      setTimeout(() => dismiss(id), duration);
    },
    [dismiss]
  );

  const value = useMemo(
    () => ({
      success: (m, o) => show(m, { ...o, type: 'success' }),
      error: (m, o) => show(m, { ...o, type: 'error' }),
      info: (m, o) => show(m, { ...o, type: 'info' }),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-5 right-5 z-[70] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-3"
        role="status"
        aria-live="polite"
      >
        {toasts.map((t) => {
          const tone = TONES[t.type] || TONES.info;
          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${tone.cls} bg-bg-alt/95 p-4 text-sm text-text shadow-glow backdrop-blur animate-[fadeUp_0.4s_ease-out]`}
            >
              <Icon name={tone.icon} className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              <p className="flex-1 leading-relaxed">{t.message}</p>
              <button
                type="button"
                aria-label="Закрыть уведомление"
                onClick={() => dismiss(t.id)}
                className="text-text-muted hover:text-text"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
