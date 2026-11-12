import { MONTHS } from '../utils/format';

// ‹ November 2026 ›   (used on Dashboard and Budgets)
export default function MonthNav({ period, onChange }) {
  const shift = (delta) => {
    const d = new Date(period.year, period.month - 1 + delta, 1);
    onChange({ month: d.getMonth() + 1, year: d.getFullYear() });
  };

  return (
    <div className="month-nav">
      <button type="button" className="btn icon-btn" onClick={() => shift(-1)} aria-label="Previous month">
        ‹
      </button>
      <span className="month-label">
        {MONTHS[period.month - 1]} {period.year}
      </span>
      <button type="button" className="btn icon-btn" onClick={() => shift(1)} aria-label="Next month">
        ›
      </button>
    </div>
  );
}