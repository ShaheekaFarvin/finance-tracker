import { useCallback, useEffect, useState } from 'react';
import { TOAST_EVENT } from '../utils/toast';

const ICONS = { success: '✓', warning: '!', error: '!', info: 'i' };
const TITLES = { success: 'Done', warning: 'Heads up', error: 'Oops', info: 'Info' };
const DURATION = 4000; // ms before a toast closes by itself

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  // Play the exit animation first, then remove the card
  const remove = useCallback((id) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 300);
  }, []);

  useEffect(() => {
    const onToast = (e) => {
      const id = Date.now() + Math.random();
      // keep at most 4 cards on screen
      setToasts((list) => [...list.slice(-3), { id, ...e.detail }]);
      setTimeout(() => remove(id), DURATION);
    };
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, [remove]);

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`toast toast-${t.type} ${t.leaving ? 'leaving' : ''}`}
          role="status"
        >
          <span className="toast-icon">{ICONS[t.type]}</span>
          <div className="toast-body">
            <strong>{TITLES[t.type]}</strong>
            <span>{t.message}</span>
          </div>
          <button className="toast-close" onClick={() => remove(t.id)} aria-label="Dismiss">
            ×
          </button>
          <div className="toast-bar" style={{ animationDuration: `${DURATION}ms` }} />
        </div>
      ))}
    </div>
  );
}