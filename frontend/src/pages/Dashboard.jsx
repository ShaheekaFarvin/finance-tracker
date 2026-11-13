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

const COLORS = ['#2f6b45', '#4f9a7a', '#d2a93a', '#c0504d', '#6f8fbf', '#8bbf98', '#9a6fa8', '#3c7f8c', '#a58a4f'];

const tooltipStyle = {
  background: '#eef7ec',
  border: 'none',
  borderRadius: 14,
  boxShadow: '6px 6px 14px rgba(96,140,106,0.35), -4px -4px 10px rgba(255,255,255,0.8)',
  color: '#123524',
};

// Whole-rupee format for the summary cards (keeps them short on phones)
const moneyWhole = (n) =>
  new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 0,
  }).format(n);

// ---------- small icons ----------
const ICONS = {
  wallet: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h12v3" />
      <path d="M3 7v11a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2z" />
      <circle cx="16.5" cy="13.5" r="1.2" />
    </>
  ),
  card: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="3" />
      <path d="M2.5 10h19" />
      <path d="M6.5 15h4" />
    </>
  ),
  scale: (
    <>
      <path d="M12 3v18" />
      <path d="M7 21h10" />
      <path d="M5 7h14" />
      <path d="M5 7l-3 7a3 3 0 0 0 6 0z" />
      <path d="M19 7l-3 7a3 3 0 0 0 6 0z" />
    </>
  ),
  bell: (
    <>
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
  pie: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v9h9" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M22 20H2" />
    </>
  ),
};

const SvgIcon = ({ name }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    {ICONS[name]}
  </svg>
);

const CardHead = ({ icon, title }) => (
  <div className="card-head">
    <span className="head-icon">
      <SvgIcon name={icon} />
    </span>
    <h3>{title}</h3>
  </div>
);

// Animated finance scene: leaves sway, bars grow, the trend line draws itself,
// coins drop and stack up, sparkles twinkle (all CSS animations)
function HeroArt() {
  const stackA = [142, 129, 116];
  const stackB = [142, 129, 116, 103, 90];

  return (
    <svg className="hero-art" viewBox="0 0 400 170" aria-hidden="true">
      <defs>
        <linearGradient id="gCoin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e39a" />
          <stop offset="1" stopColor="#c99a2e" />
        </linearGradient>
        <linearGradient id="gBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5f9a74" />
          <stop offset="1" stopColor="#2c6444" />
        </linearGradient>
        <linearGradient id="gLeaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fc39a" />
          <stop offset="1" stopColor="#3d7c55" />
        </linearGradient>
      </defs>

      {/* soft hills */}
      <path className="wave w1" d="M0 156 C60 132 120 164 200 142 S330 118 400 136 L400 170 L0 170 Z" />
      <path className="wave w2" d="M80 170 C150 146 230 162 290 144 S370 126 400 140 L400 170 Z" />

      {/* leaves (left and right of the scene) */}
      <g transform="translate(34 152)">
        <path className="leaf l1" d="M0 0 C6 -30 34 -46 62 -38 C58 -8 30 14 0 0 Z" />
      </g>
      <g transform="translate(50 154) scale(-1 1)">
        <path className="leaf l2" d="M0 0 C4 -22 26 -34 46 -28 C44 -6 22 10 0 0 Z" />
      </g>
      <g transform="translate(352 154)">
        <path className="leaf l3" d="M0 0 C2 -40 20 -74 48 -92 C62 -56 40 -10 0 0 Z" />
      </g>
      <g transform="translate(368 156) scale(-1 1)">
        <path className="leaf l4" d="M0 0 C4 -30 24 -56 52 -66 C60 -34 36 -6 0 0 Z" />
      </g>

      <ellipse className="art-shadow" cx="200" cy="158" rx="160" ry="5" />

      {/* growing bars */}
      <rect className="bar b1" x="84" y="112" width="24" height="44" rx="8" />
      <rect className="bar b2" x="116" y="94" width="24" height="62" rx="8" />
      <rect className="bar b3" x="148" y="72" width="24" height="84" rx="8" />
      <rect className="bar b4" x="180" y="50" width="24" height="106" rx="8" />

      {/* trend line + arrow head */}
      <polyline className="trend" points="96,98 130,78 162,56 194,34 240,8" />
      <polygon className="trend-head" points="248,4 243,13 237,3" />

      {/* coin stacks */}
      {stackA.map((y, i) => (
        <rect key={`a${i}`} className="coin" style={{ animationDelay: `${0.9 + i * 0.15}s` }} x="222" y={y} width="50" height="13" rx="6.5" />
      ))}
      {stackB.map((y, i) => (
        <rect key={`b${i}`} className="coin" style={{ animationDelay: `${1.1 + i * 0.15}s` }} x="284" y={y} width="50" height="13" rx="6.5" />
      ))}

      {/* sparkles */}
      <g transform="translate(310 52)">
        <path className="spark s1" d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" />
      </g>
      <g transform="translate(264 66)">
        <path className="spark s2" d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8 Z" />
      </g>
      <g transform="translate(372 34)">
        <path className="spark s3" d="M0 -7 L2 -2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2 -2 Z" />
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

function StatCard({ label, amount, variant, icon, valueClass = '' }) {
  const value = useCountUp(amount);
  return (
    <div className={`card stat-card stat-${variant}`}>
      <span className="stat-icon">
        <SvgIcon name={icon} />
      </span>
      <div className="stat-text">
        <h3>{label}</h3>
        <div className={`value ${valueClass}`}>{moneyWhole(value)}</div>
      </div>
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
            <StatCard label="Income" amount={data.totals.income} variant="income" icon="wallet" valueClass="text-income" />
            <StatCard label="Expenses" amount={data.totals.expense} variant="expense" icon="card" valueClass="text-expense" />
            <StatCard
              label="Balance"
              amount={data.totals.balance}
              variant="balance"
              icon="scale"
              valueClass={data.totals.balance < 0 ? 'text-expense' : 'text-income'}
            />
          </div>

          <div className="card alert-card">
            <CardHead icon="bell" title="Budget alerts" />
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
              <CardHead icon="pie" title="Spending by category" />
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
              <CardHead icon="chart" title="Last 6 months" />
              <div className="chart-box">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#b9d2bb" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: '#5b7a66', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fill: '#5b7a66', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                      width={45}
                      tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)}
                    />
                    <Tooltip
                      formatter={(v) => money(v)}
                      contentStyle={tooltipStyle}
                      cursor={{ fill: 'rgba(18, 53, 36, 0.06)' }}
                    />
                    <Legend />
                    <Bar dataKey="income" name="Income" fill="#2f7a4d" radius={[8, 8, 0, 0]} />
                    <Bar dataKey="expense" name="Expense" fill="#c0504d" radius={[8, 8, 0, 0]} />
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