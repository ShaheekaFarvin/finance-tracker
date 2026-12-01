import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrors } from '../api';
import Icon from '../components/Icon';
import Errors from '../components/Errors';
import Spark from '../components/Spark';
import Segmented from '../components/Segmented';
import CategoryDonut from '../components/Donut';
import { change, isoDate, moneyWhole } from '../utils/format';

const RANGES = [
  { value: 'month', label: 'This Month', before: 'last month' },
  { value: 'quarter', label: '3 Months', before: 'the 3 months before' },
  { value: 'year', label: '1 Year', before: 'the year before' },
];

export default function Analytics() {
  const [range, setRange] = useState('month');
  const [data, setData] = useState(null);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/analytics', { params: { range, today: isoDate() } })
      .then((res) => {
        if (cancelled) return;
        setData({ ...res.data, range });
        setErrors([]);
      })
      .catch((err) => {
        if (!cancelled) setErrors(getErrors(err));
      });
    return () => {
      cancelled = true;
    };
  }, [range]);

  const ready = data && data.range === range;
  const before = RANGES.find((r) => r.value === range).before;
  const diff = ready ? change(data.total, data.previous) : null;
  const series = ready ? data.series : [];
  // the line starts at zero and stops at today; the bars show the whole period
  const passed = series.filter((b) => b.from <= isoDate());
  const running = [0, ...passed.map((_, i) => passed.slice(0, i + 1).reduce((s, b) => s + b.total, 0))];
  const lineWidth = series.length ? Math.max((passed.length / series.length) * 100, 12) : 100;
  const max = Math.max(...series.map((s) => s.total), 1);
  const every = Math.max(1, Math.ceil(series.length / 6));

  return (
    <>
      <header className="screen-head">
        <h1>Analytics</h1>
      </header>
      <Segmented label="Period" value={range} onChange={setRange} options={RANGES} />
      <Errors list={errors} />
      {!ready ? (
        errors.length === 0 && <div className="skeleton" aria-label="Loading" />
      ) : (
        <div className="columns">
          <div className="column">
            <section className="card spending">
              <p>Total Spending</p>
              <p className="figure">{moneyWhole(data.total)}</p>
              {diff !== null && (
                <p className={`delta ${diff > 0 ? 'expense' : 'income'}`}>
                  <Icon name={diff > 0 ? 'arrowUp' : 'arrowDown'} /> {diff > 0 ? '+' : ''}
                  {diff}%
                </p>
              )}
              <div style={{ width: `${lineWidth}%` }}>
                <Spark values={running} dots className="big-spark" />
              </div>
              <div className="bars" aria-label="Spending per period">
                {series.map((s, i) => (
                  <div key={s.from} title={`${s.label}: ${moneyWhole(s.total)}`}>
                    <div>
                      <i style={{ height: `${(s.total / max) * 100}%` }} />
                    </div>
                    <span>{i % every === 0 ? s.label : ''}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>
          <div className="column">
            <section className="card">
              <div className="card-head">
                <h2>Category Breakdown</h2>
                <Link to="/transactions">View Details →</Link>
              </div>
              <CategoryDonut list={data.by_category} empty="No expenses in this period." />
            </section>
            <div className="insight tilt">
              <span className="insight-icon">
                <Icon name="trendUp" />
              </span>
              <span>
                <small>
                  {diff === null
                    ? `There is no spending in ${before} to compare with.`
                    : diff === 0
                      ? `Spending is the same as ${before}.`
                      : `Spending is ${Math.abs(diff)}% ${diff > 0 ? 'higher' : 'lower'} than ${before}, up to the same day.`}
                </small>
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
