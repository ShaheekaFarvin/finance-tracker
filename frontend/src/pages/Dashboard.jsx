import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrors } from '../api';
import Coin3D from '../components/Coin3D';
import MonthNav from '../components/MonthNav';
import Icon from '../components/Icon';
import { Ring, Donut, GlowLine, GlowWave, PillBars } from '../components/charts';
import { useAuth } from '../context/useAuth';
import { notify } from '../utils/toast';
import { MONTHS } from '../utils/format';

const now = new Date();

const SEGMENT_COLORS = ['#3b82f6', '#fb923c', '#34d399', '#f472b6', '#a78bfa', '#22d3ee', '#fbbf24', '#94a3b8'];

// ---------- helpers ----------
const moneyWhole = (n) =>
  new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(n);

// 17000 -> "LKR 17k"
const compact = (n) => {
  if (n >= 1000000) return `LKR ${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `LKR ${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
  return `LKR ${Math.round(n)}`;
};

const greeting = (hour) => (hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening');

// 'YYYY-MM-DD' -> Date (local time)
const toDate = (str) => {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const shortDate = (str) => {
  const d = toDate(str);
  return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;
};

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
function useCountUp(target, duration = 1000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (time) => {
      const progress = Math.min((time - start) / duration, 1);
      setValue(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

// Live clock (updates every 30 seconds)
function useClock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);
  return time;
}

// ---------- cards ----------
function GreetingCard({ name, trend }) {
  const clock = useClock();
  const time = clock.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="card span-8 dash-greeting">
      <div className="greet-left">
        <span className="time-pill">{time}</span>
        <Coin3D size={58} className="greet-coin" />
        <p className="greet-hello">{greeting(clock.getHours())},</p>
        <h2 className="greet-name">{name}</h2>
        <p className="muted greet-sub">Stay on track and make every rupee count.</p>
      </div>
      <div className="greet-chart">
        <GlowLine values={trend.map((t) => t.expense)} />
        <span className="chart-caption">Spending, last 6 months</span>
      </div>
    </div>
  );
}

function DateCard({ data, period }) {
  const clock = useClock();
  const balance = useCountUp(data ? data.totals.balance : 0);

  return (
    <div className="card span-4 date-card">
      <div>
        <h3>{clock.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</h3>
        <p className="muted">{clock.toLocaleDateString('en-US', { weekday: 'long' })}</p>
      </div>

      <div>
        <div className={`date-balance ${data && data.totals.balance < 0 ? 'text-expense' : ''}`}>
          {data ? moneyWhole(balance) : '...'}
        </div>
        <p className="muted">Balance, {MONTHS[period.month - 1]}</p>
      </div>

      <div className="date-foot">
        <span className="text-income">In {data ? compact(data.totals.income) : '...'}</span>
        <span className="text-expense">Out {data ? compact(data.totals.expense) : '...'}</span>
      </div>
    </div>
  );
}

function SavingsCard({ totals, period }) {
  const { income, expense } = totals;
  const rate = income > 0 ? Math.max(0, Math.min(100, Math.round(((income - expense) / income) * 100))) : 0;
  const shown = useCountUp(rate);

  let caption = 'Great progress!';
  if (income === 0) caption = 'Add income to see your rate';
  else if (expense > income) caption = 'Spending is above income';
  else if (rate < 10) caption = 'Try to spend a little less';
  else if (rate < 30) caption = 'Good, keep saving';

  return (
    <div className="card span-8">
      <div className="ring-card-body">
        <div className="ring-card-text">
          <div className="card-title-row">
            <h3>Savings rate</h3>
            <span className="muted tiny">{MONTHS[period.month - 1]}</span>
          </div>
          <div className="big-num">
            {Math.round(shown)}
            <span>%</span>
          </div>
          <p className="muted">{caption}</p>
          <div className="duo">
            <div>
              <small>Income</small>
              <strong>{moneyWhole(income)}</strong>
            </div>
            <div>
              <small>Expenses</small>
              <strong>{moneyWhole(expense)}</strong>
            </div>
          </div>
        </div>
        <Ring value={rate} size={124} tone="blue" />
      </div>
    </div>
  );
}

function BudgetRingCard({ budgets }) {
  const limit = budgets.reduce((sum, b) => sum + b.monthly_limit, 0);
  const spent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;
  const tone = pct >= 100 ? 'red' : pct >= 80 ? 'orange' : 'teal';

  return (
    <div className="card span-4 center-card">
      <h3>Budget used</h3>
      <Ring value={pct} size={124} tone={tone}>
        <span className="ring-pct">{limit > 0 ? `${pct}%` : '--'}</span>
        <span className="ring-sub">{limit > 0 ? `of ${compact(limit)}` : 'No budgets yet'}</span>
      </Ring>
      <Link to="/budgets" className="btn btn-small">
        {limit > 0 ? 'Manage budgets' : 'Set a budget'}
      </Link>
    </div>
  );
}

function RecentCard({ recent }) {
  return (
    <div className="card span-8">
      <div className="card-title-row">
        <h3>Recent transactions</h3>
        <Link to="/transactions" className="round-link" aria-label="Add a transaction" title="Add a transaction">
          <Icon name="plus" />
        </Link>
      </div>

      {recent.length === 0 ? (
        <p className="muted empty">No transactions yet. Add your first one.</p>
      ) : (
        <div className="recent-list">
          {recent.map((t) => (
            <div className="recent-row" key={t.transaction_id}>
              <span className={`recent-dot dot-${t.type}`}>
                <Icon name={t.type === 'income' ? 'arrowDown' : 'arrowUp'} />
              </span>
              <div className="recent-main">
                <strong>{t.description || t.category}</strong>
                <span className="recent-meta">
                  {t.category} · {shortDate(t.transaction_date)}
                </span>
              </div>
              <span className={`recent-amount text-${t.type}`}>
                {t.type === 'income' ? '+' : '-'} {moneyWhole(t.amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function TopSpendCard({ byCategory, expense }) {
  const top = byCategory[0];
  const share = top && expense > 0 ? Math.round((top.total / expense) * 100) : 0;

  return (
    <div className="card span-4 mood-card">
      <h3>Top spending</h3>
      <div className="mood-title">{top ? top.category : 'No expenses yet'}</div>
      <div className="mood-wave">
        <GlowWave />
      </div>
      <div className="mood-foot">
        <div>
          <small>Share of expenses</small>
          <strong className={share >= 50 ? 'text-expense' : 'text-income'}>{top ? `${share}%` : '--'}</strong>
        </div>
        {top && <small>{moneyWhole(top.total)}</small>}
      </div>
    </div>
  );
}

function WeekCard({ week }) {
  const bars = week.map((d) => ({
    label: toDate(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
    value: d.expense,
  }));
  const total = week.reduce((sum, d) => sum + d.expense, 0);

  return (
    <div className="card span-8">
      <div className="card-title-row">
        <h3>This week</h3>
        <span className="muted tiny">Last 7 days, spending</span>
      </div>
      <PillBars data={bars} format={compact} />
      <p className="muted week-total">Total spent: {moneyWhole(total)}</p>
    </div>
  );
}

function QuickCard() {
  const tiles = [
    { to: '/transactions', icon: 'transactions', label: 'Transactions' },
    { to: '/budgets', icon: 'budgets', label: 'Budgets' },
    { to: '/categories', icon: 'categories', label: 'Categories' },
    { to: '/profile', icon: 'user', label: 'Profile' },
  ];

  return (
    <div className="card span-4">
      <h3>Quick actions</h3>
      <div className="quick-grid">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="quick-tile">
            <Icon name={t.icon} />
            <span>{t.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

function BudgetsCard({ budgets }) {
  const rows = [...budgets].sort((a, b) => b.percent_used - a.percent_used).slice(0, 4);

  return (
    <div className="card span-8">
      <div className="card-title-row">
        <h3>Budgets</h3>
        <Link to="/budgets" className="link-more">
          View all
        </Link>
      </div>

      {rows.length === 0 ? (
        <p className="muted empty">
          No budgets for this month. <Link to="/budgets">Set one now</Link>
        </p>
      ) : (
        <div className="recent-list">
          {rows.map((b) => {
            const state = b.over_budget ? 'over' : b.percent_used >= 80 ? 'warn' : 'ok';
            return (
              <div className="recent-row" key={b.budget_id}>
                <span className={`pct-chip ${state}`}>{b.percent_used}%</span>
                <div className="recent-main">
                  <strong>{b.category}</strong>
                  <span className="recent-meta">
                    {moneyWhole(b.spent)} of {moneyWhole(b.monthly_limit)}
                  </span>
                  <div className="progress mini">
                    <div className={`progress-fill ${state === 'ok' ? '' : state}`} style={{ width: `${Math.min(b.percent_used, 100)}%` }} />
                  </div>
                </div>
                <span className={`status-dot ${state}`} title={b.over_budget ? 'Over budget' : state === 'warn' ? 'Close to limit' : 'On track'} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CategoryCard({ byCategory, expense }) {
  const top = byCategory.slice(0, 5);
  const segments = top.map((c, i) => ({ label: c.category, value: c.total, color: SEGMENT_COLORS[i % SEGMENT_COLORS.length] }));

  return (
    <div className="card span-4">
      <h3>Spending by category</h3>

      {top.length === 0 ? (
        <p className="muted empty">No expenses this month.</p>
      ) : (
        <>
          <div className="donut-wrap">
            <Donut segments={segments} size={124}>
              <span className="ring-pct small">{compact(expense)}</span>
              <span className="ring-sub">Spent</span>
            </Donut>
          </div>
          <div className="legend">
            {segments.map((s) => {
              const pct = expense > 0 ? Math.round((s.value / expense) * 100) : 0;
              return (
                <div className="legend-row" key={s.label}>
                  <span className="legend-name">
                    <i style={{ background: s.color }} />
                    {s.label}
                  </span>
                  <span className="legend-bar">
                    <span style={{ width: `${pct}%`, background: s.color }} />
                  </span>
                  <span className="legend-pct">{pct}%</span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// All the cards (kept separate from the data loading below)
export function DashboardBody({ data, name, period }) {
  return (
    <div className="bento">
      <GreetingCard name={name} trend={data ? data.trend : []} />
      <DateCard data={data} period={period} />

      {data && (
        <>
          <SavingsCard totals={data.totals} period={period} />
          <BudgetRingCard budgets={data.budgets} />
          <RecentCard recent={data.recent} />
          <TopSpendCard byCategory={data.by_category} expense={data.totals.expense} />
          <WeekCard week={data.week} />
          <QuickCard />
          <BudgetsCard budgets={data.budgets} />
          <CategoryCard byCategory={data.by_category} expense={data.totals.expense} />
        </>
      )}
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

  // One API call gives everything the dashboard needs
  useEffect(() => {
    let cancelled = false;
    api
      .get('/dashboard/summary', {
        // "today" in the user's own time zone, not the server's
        params: { ...period, today: new Date().toLocaleDateString('en-CA') },
      })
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

  return (
    <div className="stagger">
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

      <DashboardBody data={data} name={firstName} period={period} />
    </div>
  );
}