import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrors } from '../api';
import { useAuth } from '../context/useAuth';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import Errors from '../components/Errors';
import TxRow from '../components/TxRow';
import CategoryDonut from '../components/Donut';
import Wave from '../components/Wave';
import Quote from '../components/Quote';
import { Meter } from '../components/charts';
import { budgetState, change, isoDate, money, moneyWhole, MONTHS } from '../utils/format';
import { getPref, setPref } from '../utils/prefs';
import Chip from '../components/Chip';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good Morning,' : h < 17 ? 'Good Afternoon,' : 'Good Evening,';
};

const ACTIONS = [
  { to: '/add?type=expense', icon: 'minus', label: 'Add Expense' },
  { to: '/add?type=income', icon: 'plus', label: 'Add Income' },
  { to: '/goals?transfer=1', icon: 'next', label: 'Transfer' },
  { to: '/goals', icon: 'target', label: 'Goals' },
];

// Honest message based on this month's savings against the same days last month
function insight({ saved, saved_before }) {
  if (saved === 0) return ['A fresh month', 'Add your income and expenses to see how you are doing.'];
  const diff = change(saved, saved_before);
  if (saved < 0) return ['Watch your spending', 'You have spent more than you earned this month.'];
  if (diff !== null && diff >= 0) return ['You’re on track!', `You saved ${Math.round(diff)}% more than by this day last month.`];
  if (diff !== null) return ['Savings are lower', `You saved ${Math.round(-diff)}% less than by this day last month.`];
  if (saved > 0) return ['Good start!', `You have saved ${moneyWhole(saved)} so far this month.`];
  return ['Start tracking', 'Add your income and expenses to see how you are doing.'];
}

function Balance({ overall, name }) {
  const [hidden, setHidden] = useState(() => getPref('hideBalance', false));
  const diff = overall.last_month_balance > 0 ? change(overall.balance, overall.last_month_balance) : null;
  const text = money(overall.balance);

  const toggle = () => {
    setPref('hideBalance', !hidden);
    setHidden(!hidden);
  };

  return (
    <section className="balance-card metal">
      <div className="metal-top">
        <span className="metal-brand">Finora</span>
        <Chip />
      </div>
      <div className="balance-label">
        <h2>Total Balance</h2>
        <button type="button" className="icon-btn" onClick={toggle} aria-pressed={hidden} aria-label={hidden ? 'Show balance' : 'Hide balance'}>
          <Icon name={hidden ? 'eyeOff' : 'eye'} />
        </button>
      </div>
      <p className="balance">
        {hidden ? 'Rs. ••••••' : text.slice(0, -3)}
        {!hidden && <small>{text.slice(-3)}</small>}
      </p>
      <div className="metal-foot">
        <span className="metal-name">{name}</span>
        {diff !== null && !hidden && (
          <p className="delta">
            <b className={diff >= 0 ? 'income' : 'expense'}>
              <Icon name={diff >= 0 ? 'arrowUp' : 'arrowDown'} /> {diff >= 0 ? '+' : ''}
              {diff}%
            </b>{' '}
            vs last month
          </p>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [errors, setErrors] = useState([]);
  const [showAlerts, setShowAlerts] = useState(false);
  const notify = getPref('notifications', true);

  useEffect(() => {
    const now = new Date();
    api
      .get('/dashboard/summary', { params: { month: now.getMonth() + 1, year: now.getFullYear(), today: isoDate(now) } })
      .then((res) => setData(res.data))
      .catch((err) => setErrors(getErrors(err)));
  }, []);

  const alerts = notify && data ? data.alerts : [];
  const [title, text] = data ? insight(data.overall) : [];

  return (
    <div className="home">
      <header className="hello">
        <Link to="/profile" aria-label="My profile">
          <Avatar user={user} />
        </Link>
        <div>
          <p>{greeting()}</p>
          <h1>{(user?.name || '').split(' ')[0]}! 👋</h1>
        </div>
        <button type="button" className="icon-btn bell" onClick={() => setShowAlerts(true)} aria-label={`Notifications: ${alerts.length}`}>
          <Icon name="bell" />
          {alerts.length > 0 && <i />}
        </button>
      </header>

      <Errors list={errors} />
      {!data ? (
        errors.length === 0 && <div className="skeleton" aria-label="Loading" />
      ) : (
        <div className="columns">
          <div className="column">
            <Balance overall={data.overall} name={user?.name} />
            <nav className="actions" aria-label="Quick actions">
              {ACTIONS.map((a) => (
                <Link key={a.label} to={a.to}>
                  <span>
                    <b>
                      <Icon name={a.icon} />
                    </b>
                  </span>
                  {a.label}
                </Link>
              ))}
            </nav>
            <section className="card tilt">
              <Wave />
              <div className="card-head">
                <h2>Spending Overview</h2>
                <Link to="/analytics">This Month ›</Link>
              </div>
              <CategoryDonut list={data.by_category} empty={`No expenses in ${MONTHS[data.month - 1]} yet.`} />
            </section>
          </div>
          <div className="column">
            <Link to="/analytics" className="insight tilt">
              <Wave />
              <span className="insight-icon">
                <Icon name="bulb" />
              </span>
              <span>
                <strong>{title}</strong>
                <small>{text}</small>
              </span>
              <b>
                <Icon name="next" />
              </b>
            </Link>
            <section className="card">
              <Wave />
              <div className="card-head">
                <h2>Recent Transactions</h2>
                <Link to="/transactions">See all</Link>
              </div>
              {data.recent.length === 0 ? (
                <p className="empty muted">No transactions yet.</p>
              ) : (
                data.recent.map((t) => <TxRow key={t.transaction_id} tx={t} />)
              )}
            </section>
            <Quote />
          </div>
        </div>
      )}

      {showAlerts && (
        <Modal title="Notifications" onClose={() => setShowAlerts(false)}>
          {!notify ? (
            <p className="muted">Notifications are off. Turn them on in your profile.</p>
          ) : alerts.length === 0 ? (
            <p className="muted">Nothing to report. Your budgets are on track.</p>
          ) : (
            <ul className="mini-budgets">
              {alerts.map((b) => (
                <li key={b.budget_id}>
                  <div>
                    <span>{b.category}</span>
                    <small>{b.percent_used}% of budget used</small>
                  </div>
                  <Meter percent={b.percent_used} state={budgetState(b)} label={b.category} />
                </li>
              ))}
            </ul>
          )}
          <div className="modal-actions">
            <Link to="/budgets" className="btn">
              Open budgets
            </Link>
          </div>
        </Modal>
      )}
    </div>
  );
}
