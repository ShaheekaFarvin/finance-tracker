import { useEffect, useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import api, { getErrors } from '../api';
import MonthNav from '../components/MonthNav';
import { money, MONTHS } from '../utils/format';

const now = new Date();

const COLORS = ['#2f5d3f', '#3f7a8a', '#8a6b2f', '#8a3b2f', '#5b4b8a', '#4f7a3a', '#7a4f6a', '#2f4f6b', '#6b6b2f'];

const tooltipStyle = {
  background: '#aec4b0',
  border: 'none',
  borderRadius: 14,
  boxShadow: '6px 6px 12px #8aa48e, -6px -6px 12px #c9ddc9',
  color: '#1f3d2b',
};

// Number that counts up smoothly from 0 to the target
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (time) => {
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out
      setValue(target * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function StatCard({ label, amount, className = '' }) {
  const value = useCountUp(amount);
  return (
    <div className="card">
      <h3>{label}</h3>
      <div className={`value ${className}`}>{money(value)}</div>
    </div>
  );
}

export default function Dashboard() {
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });
  const [data, setData] = useState(null);
  const [errors, setErrors] = useState([]);

  // One API call gives totals, chart data and alerts
  useEffect(() => {
    let cancelled = false;
    api
      .get('/dashboard/summary', { params: period })
      .then((res) => {
        if (!cancelled) {
          setData(res.data);
          setErrors([]);
        }
      })
      .catch((err) => {
        if (!cancelled) setErrors(getErrors(err));
      });
    return () => {
      cancelled = true;
    };
  }, [period]);

  // 'YYYY-MM' -> 'Nov'
  const trend = (data?.trend || []).map((t) => ({
    ...t,
    label: MONTHS[Number(t.month.slice(5)) - 1].slice(0, 3),
  }));

  return (
    <div className="stagger">
      <div>
        <h1>Dashboard</h1>
        <p className="muted">Your money at a glance.</p>
      </div>

      <MonthNav period={period} onChange={setPeriod} />

      {errors.length > 0 && (
        <div>
          <div className="error-box">
            {errors.map((e) => (
              <div key={e}>{e}</div>
            ))}
          </div>
        </div>
      )}

      {!data ? (
        <p className="muted">Loading...</p>
      ) : (
        <>
          <div className="grid">
            <StatCard label="Income" amount={data.totals.income} className="text-income" />
            <StatCard label="Expenses" amount={data.totals.expense} className="text-expense" />
            <StatCard
              label="Balance"
              amount={data.totals.balance}
              className={data.totals.balance < 0 ? 'text-expense' : 'text-income'}
            />
          </div>

          <div className="card">
            <h3>Budget alerts</h3>
            {data.alerts.length === 0 ? (
              <p className="muted empty">All good. No budget is close to its limit.</p>
            ) : (
              <div className="list">
                {data.alerts.map((a) => (
                  <div className="list-item" key={a.budget_id}>
                    <span className="item-name">{a.category}</span>
                    <span className={`amount ${a.over_budget ? 'text-expense' : ''}`}>
                      {a.over_budget
                        ? `Over by ${money(-a.remaining)}`
                        : `${a.percent_used}% used, ${money(a.remaining)} left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-2">
            <div className="card">
              <h3>Spending by category</h3>
              {data.by_category.length === 0 ? (
                <p className="muted empty">No expenses this month.</p>
              ) : (
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.by_category}
                        dataKey="total"
                        nameKey="category"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {data.by_category.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => money(v)} contentStyle={tooltipStyle} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="card">
              <h3>Last 6 months</h3>
              <div className="chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#8aa48e" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#587562', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fill: '#587562', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={45}
                      tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                    />
                    <Tooltip
                      formatter={(v) => money(v)}
                      contentStyle={tooltipStyle}
                      cursor={{ fill: 'rgba(31, 61, 43, 0.06)' }}
                    />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#2f6b3f" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="expense" name="Expense" fill="#8a3b2f" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}