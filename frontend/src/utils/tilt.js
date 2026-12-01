// Cards lean towards the mouse. One listener for the whole app.
// Skipped on touch screens and when the user turned animations off.
const TARGETS = '.bento > .card, .grid > .card, .mini-stat, .auth-shell, .profile-card';
const MAX = 9; // degrees

export function initTilt() {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let active = null;
  const reset = () => {
    if (!active) return;
    active.classList.remove('is-tilting');
    ['--rx', '--ry'].forEach((v) => active.style.removeProperty(v));
    active = null;
  };

  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest?.(TARGETS);
    // keep forms still while the user is typing in them
    if (!el || el.contains(document.activeElement?.closest('input, select'))) return reset();
    if (el !== active) {
      reset();
      active = el;
      el.classList.add('is-tilting');
    }
    const box = el.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    // big cards lean less than small ones
    const strength = MAX * Math.min(1, 360 / Math.max(box.width, box.height));
    el.style.setProperty('--rx', `${((0.5 - y) * strength).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${((x - 0.5) * strength).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  });
  document.documentElement.addEventListener('pointerleave', reset);
}
