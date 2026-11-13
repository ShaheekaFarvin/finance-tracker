import { useEffect, useRef, useState } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import api, { getErrors } from '../api';
import MonthNav from '../components/MonthNav';
import { useAuth } from '../context/AuthContext';
import { notify } from '../utils/toast';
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


// Whole-rupee format for the summary cards (keeps them short on phones)
const moneyWhole = (n) =>
  new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 0,
  }).format(n);

// Animated finance scene: bars grow, trend line draws, coins drop and stack,
// a gold coin floats and flips, sparkles twinkle (all CSS animations)
function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 260 150" aria-hidden="true">
      <defs>
        <linearGradient id="heroCoin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e39a" />
          <stop offset="1" stopColor="#c79a2e" />
        </linearGradient>
      </defs>

      <ellipse className="art-shadow" cx="130" cy="142" rx="118" ry="6" />

      {/* growing bars */}
      <rect className="bar b1" x="20" y="98" width="26" height="42" rx="8" />
      <rect className="bar b2" x="56" y="78" width="26" height="62" rx="8" />
      <rect className="bar b3" x="92" y="54" width="26" height="86" rx="8" />

      {/* trend line + arrow head */}
      <polyline className="trend" points="24,90 68,68 104,46 150,20" />
      <polygon className="trend-head" points="158,16 153,26 147,14" />

      {/* coin stack */}
      <rect className="coin k1" x="165" y="126" width="62" height="14" rx="7" />
      <rect className="coin k2" x="165" y="113" width="62" height="14" rx="7" />
      <rect className="coin k3" x="165" y="100" width="62" height="14" rx="7" />

      {/* floating coin */}
      <g className="flip-bob">
        <g className="flip">
          <circle cx="196" cy="68" r="22" fill="url(#heroCoin)" stroke="#a97f1f" strokeWidth="2" />
          <circle cx="196" cy="68" r="14" fill="none" stroke="#a97f1f" strokeWidth="2" opacity="0.55" />
          <path d="M184 60a14 14 0 0 1 10-8" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.7" />
        </g>
      </g>

      {/* sparkles */}
      <g transform="translate(236 30)">
        <path className="spark s1" d="M0 -8 L2.4 -2.4 L8 0 L2.4 2.4 L0 8 L-2.4 2.4 L-8 0 L-2.4 -2.4 Z" />
      </g>
      <g transform="translate(150 70)">
        <path className="spark s2" d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8 Z" />
      </g>
      <g transform="translate(246 96)">
        <path className="spark s3" d="M0 -5 L1.5 -1.5 L5 0 L1.5 1.5 L0 5 L-1.5 1.5 L-5 0 L-1.5 -1.5 Z" />
      </g>
    </svg>
  );
}

// Pop-up card when a budget is close to (or over) its limit
function budgetToast(alerts) {
  if (alerts.length === 0) return;
  const first = alerts[0];
  const text =
    alerts.length === 1
      ? `${first.category}: ${first.over_budget ? 'over budget' : `${first.percent_used}% of budget used`}`
      : `${alerts.length} budgets are close to or over their limit`;
  setTimeout(() => notify('warning', text), 900);
}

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
      <div className={`value ${className}`}>{moneyWhole(value)}</div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const firstName = (user?.name || '').split(' ')[0];
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });
  const [data, setData] = useState(null);
  const [errors, setErrors] = useState([]);
  const alertedRef = useRef(false); // show the alert pop-up only once per visit

  // One API call gives totals, chart data and alerts
  useEffect(() => {
    let cancelled = false;
    api
      .get('/dashboard/summary', { params: period })
      .then((res) => {
        if (!cancelled) {
          setData(res.data);
          setErrors([]);
          if (!alertedRef.current) {
            alertedRef.current = true;
            budgetToast(res.data.alerts);
          }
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
      <div className="card hero">
        <div className="hero-text">
          <h2>Welcome back, {firstName}</h2>
          <p className="muted">Track every rupee. Hit every budget.</p>
        </div>
        <HeroArt />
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
          <div className="grid stat-grid">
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