import { compact, moneyWhole, MONTHS } from '../utils/format';

// Income and expense side by side for the last six months
export function CashFlow({ trend }) {
  const max = Math.max(...trend.flatMap((t) => [t.income, t.expense]), 1);
  return (
    <div className="flow">
      {trend.map((t) => {
        const name = MONTHS[Number(t.month.slice(5)) - 1];
        const text = `${name}: income ${moneyWhole(t.income)}, expenses ${moneyWhole(t.expense)}`;
        return (
          <div className="flow-col" key={t.month} tabIndex={0} aria-label={text}>
            <div className="flow-tip">
              <span>In {compact(t.income)}</span>
              <span>Out {compact(t.expense)}</span>
            </div>
            <div className="flow-bars">
              <i className="in" style={{ height: `${(t.income / max) * 100}%` }} />
              <i className="out" style={{ height: `${(t.expense / max) * 100}%` }} />
            </div>
            <span>{name.slice(0, 3)}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Donut({ segments, children }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const parts = segments.map((s, i) => ({
    ...s,
    share: (s.value / total) * 100,
    start: (segments.slice(0, i).reduce((sum, x) => sum + x.value, 0) / total) * 100,
  }));
  return (
    <div className="donut">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        {parts.map((p) => (
          <circle
            key={p.label}
            cx="60"
            cy="60"
            r="52"
            pathLength="100"
            stroke={p.color}
            strokeDasharray={`${Math.max(p.share - (parts.length > 1 ? 0.8 : 0), 0.3)} 100`}
            strokeDashoffset={-p.start}
          />
        ))}
      </svg>
      <div>{children}</div>
    </div>
  );
}

export function Meter({ percent, state = 'ok', label }) {
  return (
    <div
      className={`meter ${state}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.min(percent, 100)}
      aria-valuetext={`${percent}% used`}
    >
      <i style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  );
}

// Spending for each of the last seven days
export function WeekBars({ days }) {
  const max = Math.max(...days.map((d) => d.value), 1);
  return (
    <div className="week">
      {days.map((d) => (
        <div className="week-col" key={d.key} aria-label={`${d.label}: ${moneyWhole(d.value)}`}>
          <small>{d.value ? compact(d.value) : ''}</small>
          <div>
            <i style={{ height: `${(d.value / max) * 100}%` }} />
          </div>
          <span>{d.label}</span>
        </div>
      ))}
    </div>
  );
}
