import { useEffect, useRef } from 'react';

// A 3D field of gold dust that rolls like a wave (drawn on a canvas, no library)
export default function Wave({ className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let last = 0;
    let visible = false;

    const draw = (time) => {
      if (!still) frame = visible ? requestAnimationFrame(draw) : 0;
      // 30 frames a second is smooth enough and easy on the battery
      if (!still && time - last < 33) return;
      last = time;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const light = document.documentElement.dataset.theme === 'light';
      const t = time / 1400;
      for (let row = 0; row < 26; row++) {
        const depth = row / 25; // 0 = far, 1 = near
        const scale = 0.45 + depth * 0.9;
        ctx.fillStyle = `rgba(${light ? '163, 108, 22' : '240, 186, 98'}, ${0.12 + depth * 0.55})`;
        for (let col = 0; col <= 90; col++) {
          const u = col / 90 - 0.5;
          const lift = Math.sin(u * 8 + t + depth * 3) * 0.13 + Math.cos(u * 15 - t * 0.7 + depth * 6) * 0.05;
          const x = w / 2 + u * w * 1.15 * scale;
          const y = h * (0.28 + depth * 0.5) + lift * h * scale - u * h * 0.28;
          ctx.fillRect(x, y, scale * 1.4, scale * 1.4);
        }
      }
    };

    // only animate waves that are on screen
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    });
    watcher.observe(canvas);
    const repaint = () => {
      last = -100;
      if (still) draw(0);
    };
    window.addEventListener('themechange', repaint);
    return () => {
      watcher.disconnect();
      window.removeEventListener('themechange', repaint);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={ref} className={`wave ${className}`} aria-hidden="true" />;
}
