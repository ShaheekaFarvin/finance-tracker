// Smooth gold line with a soft fill
export default function Spark({ values, dots = false, className = '' }) {
  const list = values.length > 1 ? values : [0, 0];
  const max = Math.max(...list, 1);
  const min = Math.min(...list, 0);
  const pts = list.map((v, i) => [(i / (list.length - 1)) * 300, 92 - ((v - min) / (max - min || 1)) * 80]);
  const line = pts.reduce((d, [x, y], i) => {
    if (!i) return `M${x},${y}`;
    const [px, py] = pts[i - 1];
    const mid = (px + x) / 2;
    return `${d} C${mid},${py} ${mid},${y} ${x},${y}`;
  }, '');
  const step = Math.ceil(pts.length / 10);

  return (
    <svg className={`spark ${className}`} viewBox="-6 0 312 100" preserveAspectRatio="none" aria-hidden="true">
      <path className="spark-area" d={`${line} L300,100 L0,100 Z`} />
      <path className="spark-line" d={line} pathLength="1" />
      {dots &&
        pts
          .filter((_, i) => i % step === 0 || i === pts.length - 1)
          .map(([x, y]) => <path key={x} className="spark-dot" d={`M${x},${y}h0.01`} />)}
    </svg>
  );
}
