import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { notify } from '../utils/toast';
import { getTheme, applyTheme } from '../utils/theme';
import Logo from './Logo';
import Scene3D from './Scene3D';
import Avatar from './Avatar';
import Icon from './Icon';

function NavItem({ to, icon, label, end, onClick }) {
  return (
    <NavLink to={to} end={end} onClick={onClick} data-tip={label} aria-label={label}>
      <Icon name={icon} />
      <span className="nav-label">{label}</span>
    </NavLink>
  );
}

// Desktop: slim icon rail on the left (names show as tooltips).
// Phone: a small menu card drops down under the ☰ button (top right).
// <Outlet /> is where the current page appears.
export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(getTheme);
  const close = () => setOpen(false);
  const firstName = (user?.name || '').split(' ')[0];

  // Esc closes the phone menu
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  };

  const handleLogout = () => {
    close();
    logout();
    notify('info', 'You have been logged out');
  };

  return (
    <div className="app-shell">
      <Scene3D />
      {/* Phone top bar (hidden on desktop) */}
      <div className="mobile-bar">
        <div className="mobile-pill">
          <div className="brand">
            <Logo size={30} />
            <span>Finance Tracker</span>
          </div>
          <button
            className="btn icon-btn"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? '×' : '☰'}
          </button>
        </div>
      </div>

      {/* Dim layer behind the phone menu */}
      <div className={`backdrop ${open ? 'show' : ''}`} onClick={close} />

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-head">
          <Logo size={42} />
        </div>

        <nav className="side-nav">
          <NavItem to="/" end icon="dashboard" label="Dashboard" onClick={close} />
          <NavItem to="/transactions" icon="transactions" label="Transactions" onClick={close} />
          <NavItem to="/budgets" icon="budgets" label="Budgets" onClick={close} />
          <NavItem to="/categories" icon="categories" label="Categories" onClick={close} />
        </nav>

        <div className="sidebar-foot">
          <button className="rail-btn" onClick={toggleTheme}>
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          <NavLink to="/profile" className="user-card" title="My profile" onClick={close}>
            <Avatar user={user} small />
            <span className="user-meta">
              <strong className="u-first">{firstName}</strong>
              <strong className="u-full">{user?.name}</strong>
              <small>{user?.email}</small>
            </span>
          </NavLink>

          <button className="rail-btn" onClick={handleLogout}>
            <Icon name="logout" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <main className="main">
        <div className="container">
          <Outlet />
        </div>
      </main>
    </div>
  );
}