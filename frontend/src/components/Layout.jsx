import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notify } from '../utils/toast';
import Logo from './Logo';

const initialsOf = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

// Top bar + navigation shown on every logged-in page.
// <Outlet /> is where the current page (Dashboard, Categories...) appears.
export default function Layout() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    notify('info', 'You have been logged out');
  };

  return (
    <>
      <header className="topbar">
        <div className="brand">
          <Logo size={34} />
          <span>Finance Tracker</span>
        </div>

        <nav className="nav">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/budgets">Budgets</NavLink>
          <NavLink to="/categories">Categories</NavLink>
        </nav>

        <div className="topbar-right">
          <NavLink to="/profile" className="user-chip" title="My profile">
            <span className="avatar avatar-sm">{initialsOf(user?.name)}</span>
            <span className="user-name">{user?.name}</span>
          </NavLink>
          <button className="btn btn-small btn-outline" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </>
  );
}