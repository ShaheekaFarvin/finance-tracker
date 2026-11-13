// Tiny event bus: any file can call  notify('success', 'Saved')
// and <ToastContainer /> (mounted once in App.jsx) shows the card.
export const TOAST_EVENT = 'app:toast';

export const notify = (type, message) =>
  window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: { type, message } }));