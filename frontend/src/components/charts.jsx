import { useId } from 'react';

// Ids used inside SVG url(#...) must not contain ":" (React's useId adds them)
const useSvgId = () => useId().replace(/:/g, '');

// ---------- Progress ring (gradient + glow) ----------
// tone: blue | teal | orange | red
export function Ring({ value = 0, size = 150, stroke = 12, tone = 'blue', children }) {
  const id = useSvgId();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const offset = c * (1 - pct / 100);
  const mid = size / 2;

  return (
    <div className={`ring ring-${tone}`} style={{ '--size': `${size}px` }}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--r1)' }} />
            <stop offset="1" style={{ stopColor: 'var(--r2)' }} />
          </linearGradient>
        </defs>
        <circle className="ring-bg" cx={mid} cy={mid} r={r} strokeWidth={stroke} fill="none" />
        {pct > 0 && (
          <circle
            className="ring-fg"
            cx={mid}
            cy={mid}
            r={r}
            strokeWidth={stroke}
            fill="none"
            stroke={`url(#${id})`}
            strokeLinecap="round"
            transform={`rotate(-90 ${mid} ${mid})`}
            style={{ '--circ': String(c), '--off': String(offset) }}
          />
        )}
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

// ---------- Donut with several coloured segments ----------
export function Donut({ segments, size = 150, stroke = 16, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const mid = size / 2;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;

  return (
    <div className="ring" style={{ '--size': `${size}px` }}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <circle className="ring-bg" cx={mid} cy={mid} r={r} strokeWidth={stroke} fill="none" />
        {segments.map((s, i) => {
          const len = (s.value / total) * c;
          const used = (segments.slice(0, i).reduce((sum, x) => sum + x.value, 0) / total) * c;
          const gap = segments.length > 1 ? 4 : 0;
          const dash = Math.max(len - gap, 0.5);
          const circle = (
            <circle
              key={s.label}
              className="donut-seg"
              cx={mid}
              cy={mid}
              r={r}
              strokeWidth={stroke}
              fill="none"
              stroke={s.color}
              transform={`rotate(-90 ${mid} ${mid})`}
              strokeDashoffset={-used}
              style={{
                '--circ': String(c),
                '--dash': String(dash),
                '--rest': String(c - dash),
                animationDelay: `${0.15 + i * 0.1}s`,
              }}
            />
          );
          return circle;
        })}
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

// ---------- Smooth glowing line chart ----------
const smoothPath = (pts) => {
  if (pts.length < 2) return '';
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const t = 0.2;
    d += ` C${p1.x + (p2.x - p0.x) * t},${p1.y + (p2.y - p0.y) * t} ${p2.x - (p3.x - p1.x) * t},${p2.y - (p3.y - p1.y) * t} ${p2.x},${p2.y}`;
  }
  return d;
};

export function GlowLine({ values }) {
  const id = useSvgId();
  const W = 400;
  const H = 110;
  const padX = 20;
  const top = 26;
  const bottom = 14;
  const list = values.length >= 2 ? values : [0, 0];
  const max = Math.max(...list, 1);

  const pts = list.map((v, i) => ({
    x: padX + (i * (W - padX * 2)) / (list.length - 1),
    y: H - bottom - (v / max) * (H - top - bottom),
  }));
  const line = smoothPath(pts);
  const area = `${line} L${pts[pts.length - 1].x},${H} L${pts[0].x},${H} Z`;

  return (
    <svg className="glow-line" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--p1)' }} />
          <stop offset="1" style={{ stopColor: 'var(--p3)' }} />
        </linearGradient>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--p1)', stopOpacity: 0.35 }} />
          <stop offset="1" style={{ stopColor: 'var(--p1)', stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path className="gl-area" d={area} fill={`url(#${id}a)`} />
      <path className="gl-path" d={line} pathLength="1" stroke={`url(#${id}s)`} />
      {pts.map((p, i) => (
        <circle
          key={i}
          className="gl-dot"
          cx={p.x}
          cy={p.y}
          r="3.6"
          style={{ animationDelay: `${0.5 + i * 0.12}s` }}
        />
      ))}
    </svg>
  );
}

// ---------- Soft decorative wave ----------
export function GlowWave() {
  const id = useSvgId();
  return (
    <svg className="glow-wave" viewBox="0 0 300 70" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--p1)', stopOpacity: 0 }} />
          <stop offset="0.5" style={{ stopColor: 'var(--p1)' }} />
          <stop offset="1" style={{ stopColor: 'var(--p3)' }} />
        </linearGradient>
      </defs>
      <path
        className="gw-path"
        pathLength="1"
        d="M0 42 C30 18 60 62 100 40 S170 14 205 38 S265 58 300 22"
        stroke={`url(#${id})`}
      />
    </svg>
  );
}

// ---------- Vertical pill bars (weekly activity) ----------
export function PillBars({ data, format }) {
  const max = Math.max(...data.map((d) => d.value), 0);
  const maxIndex = max > 0 ? data.findIndex((d) => d.value === max) : -1;

  return (
    <div className="pillbars">
      {data.map((d, i) => {
        const height = max > 0 && d.value > 0 ? Math.max((d.value / max) * 100, 8) : 0;
        return (
          <div
            key={`${d.label}${i}`}
            className={`pill-col ${i === maxIndex ? 'is-max' : ''}`}
            title={`${d.label}: ${format(d.value)}`}
          >
            <div className="pill-tip">{format(d.value)}</div>
            <div className="pill">
              <div className="pill-fill" style={{ height: `${height}%`, animationDelay: `${i * 0.07}s` }} />
            </div>
            <span className="pill-label">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}