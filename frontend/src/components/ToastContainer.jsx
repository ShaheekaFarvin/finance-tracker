import { useCallback, useEffect, useState } from 'react';
import { TOAST_EVENT } from '../utils/toast';
import Icon from './Icon';

const ICONS = { success: 'check', warning: 'alert', error: 'alert', info: 'bell' };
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
          <span className="toast-icon">
            <Icon name={ICONS[t.type]} />
          </span>
          <span className="toast-text">{t.message}</span>
          <button className="icon-btn" onClick={() => remove(t.id)} aria-label="Dismiss">
            <Icon name="x" />
          </button>
        </div>
      ))}
    </div>
  );
}