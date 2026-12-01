import { MONTHS } from '../utils/format';
import Icon from './Icon';

export default function MonthNav({ period, onChange }) {
  const shift = (delta) => {
    const d = new Date(period.year, period.month - 1 + delta, 1);
    onChange({ month: d.getMonth() + 1, year: d.getFullYear() });
  };

  return (
    <div className="month-nav">
      <button type="button" className="icon-btn" onClick={() => shift(-1)} aria-label="Previous month">
        <Icon name="left" />
      </button>
      <span aria-live="polite">
        {MONTHS[period.month - 1]} {period.year}
      </span>
      <button type="button" className="icon-btn" onClick={() => shift(1)} aria-label="Next month">
        <Icon name="right" />
      </button>
    </div>
  );
}
