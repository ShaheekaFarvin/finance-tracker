import { MONTHS } from '../utils/format';

const Chevron = ({ dir }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} />
  </svg>
);

// ‹  📅 November 2026  ›   (used on Dashboard and Budgets)
export default function MonthNav({ period, onChange }) {
  const shift = (delta) => {
    const d = new Date(period.year, period.month - 1 + delta, 1);
    onChange({ month: d.getMonth() + 1, year: d.getFullYear() });
  };

  return (
    <div className="month-nav">
      <button type="button" className="btn icon-btn" onClick={() => shift(-1)} aria-label="Previous month">
        <Chevron dir="left" />
      </button>

      <span className="month-label">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
        {MONTHS[period.month - 1]} {period.year}
      </span>

      <button type="button" className="btn icon-btn" onClick={() => shift(1)} aria-label="Next month">
        <Chevron dir="right" />
      </button>
    </div>
  );
}