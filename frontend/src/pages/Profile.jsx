import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrors } from '../api';
import { useAuth } from '../context/useAuth';
import Avatar from '../components/Avatar';
import Icon from '../components/Icon';
import Errors from '../components/Errors';
import Quote from '../components/Quote';
import Segmented from '../components/Segmented';
import { getTheme, saveTheme } from '../utils/theme';
import { change, isoDate, moneyWhole } from '../utils/format';
import { getPref, setPref } from '../utils/prefs';
import { notify } from '../utils/toast';

const MENU = [
  { to: '/settings', icon: 'settings', label: 'Settings' },
  { to: '/transactions', icon: 'transactions', label: 'Transactions' },
  { to: '/budgets', icon: 'budgets', label: 'Budgets' },
  { to: '/categories', icon: 'categories', label: 'Categories' },
];

export default function Profile() {
  const { user, logout } = useAuth();
  const [overall, setOverall] = useState(null);
  const [errors, setErrors] = useState([]);
  const [alerts, setAlerts] = useState(() => getPref('notifications', true));
  const [theme, setTheme] = useState(getTheme);

  const pickTheme = (value) => {
    saveTheme(value);
    setTheme(value);
  };

  useEffect(() => {
    api
      .get('/dashboard/summary', { params: { today: isoDate() } })
      .then((res) => setOverall(res.data.overall))
      .catch((err) => setErrors(getErrors(err)));
  }, []);

  // nothing recorded yet this month: a "-100%" would only look alarming
  const diff = overall && overall.saved !== 0 ? change(overall.saved, overall.saved_before) : null;
  const toggle = () => {
    setPref('notifications', !alerts);
    setAlerts(!alerts);
  };

  return (
    <div className="narrow">
      <header className="profile-head">
        <Avatar user={user} />
        <h1>{user?.name}</h1>
        <p className="muted">{user?.email}</p>
      </header>
      <Errors list={errors} />

      <section className="savings tilt">
        <span>
          <Icon name="piggy" />
        </span>
        <div>
          <small>Monthly Savings</small>
          <strong>{overall ? moneyWhole(overall.saved) : '…'}</strong>
        </div>
        {diff !== null && (
          <b className={diff >= 0 ? 'income' : 'expense'}>
            {diff >= 0 ? '↑ +' : '↓ '}
            {Math.round(diff)}%
          </b>
        )}
      </section>

      <nav className="menu">
        {MENU.map((m) => (
          <Link key={m.to} to={m.to}>
            <Icon name={m.icon} />
            <span>{m.label}</span>
            <Icon name="right" />
          </Link>
        ))}
        <div className="theme-row">
          <Icon name={theme === 'light' ? 'sun' : 'moon'} />
          <span>Theme</span>
          <Segmented
            label="Theme"
            value={theme}
            onChange={pickTheme}
            options={[
              { value: 'dark', label: 'Dark' },
              { value: 'light', label: 'Light' },
            ]}
          />
        </div>
        <button type="button" role="switch" aria-checked={alerts} onClick={toggle}>
          <Icon name="bell" />
          <span>Notifications</span>
          <i className="toggle-knob" />
        </button>
        <button
          type="button"
          onClick={() => {
            logout();
            notify('info', 'You have been logged out');
          }}
        >
          <Icon name="logout" />
          <span>Log out</span>
        </button>
      </nav>

      <Quote />
    </div>
  );
}
