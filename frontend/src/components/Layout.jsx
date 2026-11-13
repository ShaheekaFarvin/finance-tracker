import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notify } from '../utils/toast';
import Logo from './Logo';
import Avatar from './Avatar';

// Simple line icons for the menu
const ICONS = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="2" />
      <rect x="14" y="3" width="7" height="5" rx="2" />
      <rect x="14" y="12" width="7" height="9" rx="2" />
      <rect x="3" y="16" width="7" height="5" rx="2" />
    </>
  ),
  transactions: (
    <>
      <path d="M4 8h14" />
      <path d="M14 4l4 4-4 4" />
      <path d="M20 16H6" />
      <path d="M10 12l-4 4 4 4" />
    </>
  ),
  budgets: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v9h9" />
    </>
  ),
  categories: (
    <>
      <path d="M3 12l9-9h8v8l-9 9z" />
      <circle cx="16" cy="8" r="1.5" />
    </>
  ),
};

function NavItem({ to, icon, label, end, onClick }) {
  return (
    <NavLink to={to} end={end} onClick={onClick}>
      <svg
        className="nav-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ICONS[icon]}
      </svg>
      <span>{label}</span>
    </NavLink>
  );
}

// Left sidebar on desktop. On phones it becomes a small menu card that drops
// down under the ☰ button (top right) and is only as tall as its content. <Outlet /> is where the current page appears.
export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  // Esc closes the menu
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = () => {
    close();
    logout();
    notify('info', 'You have been logged out');
  };

  return (
    <div className="app-shell">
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

      {/* Dark overlay behind the phone menu */}
      <div className={`backdrop ${open ? 'show' : ''}`} onClick={close} />

      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-head">
          <div className="brand">
            <Logo size={40} />
            <span>Finance Tracker</span>
          </div>
          <button className="btn icon-btn close-btn" onClick={close} aria-label="Close menu">
            ×
          </button>
        </div>

        <nav className="side-nav">
          <NavItem to="/" end icon="dashboard" label="Dashboard" onClick={close} />
          <NavItem to="/transactions" icon="transactions" label="Transactions" onClick={close} />
          <NavItem to="/budgets" icon="budgets" label="Budgets" onClick={close} />
          <NavItem to="/categories" icon="categories" label="Categories" onClick={close} />
        </nav>

        <div className="sidebar-foot">
          <NavLink to="/profile" className="user-card" title="My profile" onClick={close}>
            <Avatar user={user} small />
            <span className="user-meta">
              <strong>{user?.name}</strong>
              <small>{user?.email}</small>
            </span>
          </NavLink>
          <button className="btn btn-small btn-outline" onClick={handleLogout}>
            Log out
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