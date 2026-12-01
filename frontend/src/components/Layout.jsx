import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import Avatar from './Avatar';
import Icon from './Icon';
import Logo from './Logo';

const TABS = [
  { to: '/', icon: 'home', label: 'Home' },
  { to: '/analytics', icon: 'analytics', label: 'Analytics' },
  { to: '/goals', icon: 'target', label: 'Goals' },
  { to: '/profile', icon: 'user', label: 'Profile' },
];
const MORE = [
  { to: '/transactions', icon: 'transactions', label: 'Transactions' },
  { to: '/budgets', icon: 'budgets', label: 'Budgets' },
  { to: '/categories', icon: 'categories', label: 'Categories' },
];

const Item = ({ to, icon, label }) => (
  <NavLink to={to} end={to === '/'}>
    <Icon name={icon} />
    <span>{label}</span>
  </NavLink>
);

// Laptop: sidebar. Phone: bottom tabs with a raised + button.
export default function Layout() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const adding = pathname === '/add';

  return (
    <div className={`shell ${adding ? 'no-tabs' : ''}`}>
      <aside className="sidebar">
        <Link to="/" className="brand">
          <Logo size={34} />
          <span className="wordmark">Finora</span>
        </Link>
        <Link to="/add" className="btn">
          <Icon name="plus" /> Add transaction
        </Link>
        <nav className="side-nav" aria-label="Main">
          {[...TABS.slice(0, 2), ...MORE, ...TABS.slice(2)].map((l) => (
            <Item key={l.to} {...l} />
          ))}
        </nav>
        <Link to="/profile" className="user-card">
          <Avatar user={user} small />
          <span>
            <strong>{user?.name}</strong>
            <small>{user?.email}</small>
          </span>
        </Link>
      </aside>

      <main className="main" key={pathname}>
        <Outlet />
      </main>

      {!adding && (
        <nav className="tabbar" aria-label="Main">
          {TABS.slice(0, 2).map((l) => (
            <Item key={l.to} {...l} />
          ))}
          <Link to="/add" className="fab" aria-label="Add transaction">
            <Icon name="plus" />
          </Link>
          {TABS.slice(2).map((l) => (
            <Item key={l.to} {...l} />
          ))}
        </nav>
      )}
    </div>
  );
}
