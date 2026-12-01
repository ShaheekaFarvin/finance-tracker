import { Donut } from './charts';

const SHADES = ['#f3c274', '#d99d45', '#b98c52', '#8f6f45', '#6d655c'];

// Donut + legend: the four biggest categories, everything else as "Others"
export default function CategoryDonut({ list, empty }) {
  const parts = list.slice(0, 4).map((c) => ({ label: c.category, value: c.total }));
  const rest = list.slice(4).reduce((sum, c) => sum + c.total, 0);
  if (rest > 0) parts.push({ label: 'Others', value: rest });
  const total = parts.reduce((sum, p) => sum + p.value, 0);

  if (total === 0) return <p className="empty muted">{empty}</p>;
  const segments = parts.map((p, i) => ({ ...p, color: SHADES[i] }));

  return (
    <div className="split">
      <Donut segments={segments} />
      <ul className="legend">
        {segments.map((s) => (
          <li key={s.label}>
            <i style={{ background: s.color }} />
            <span>{s.label}</span>
            <strong>{Math.round((s.value / total) * 100)}%</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
