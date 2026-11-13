import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { notify } from '../utils/toast';
import Logo from './Logo';
import Avatar from './Avatar';

// Top bar + navigation shown on every logged-in page.
// The wrapper is "sticky", so the bar stays at the top while you scroll.
// <Outlet /> is where the current page (Dashboard, Categories...) appears.
export default function Layout() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    notify('info', 'You have been logged out');
  };

  return (
    <>
      <div className="topbar-wrap">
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
              <Avatar user={user} small />
              <span className="user-name">{user?.name}</span>
            </NavLink>
            <button className="btn btn-small btn-outline" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </header>
      </div>

      <main className="container">
        <Outlet />
      </main>
    </>
  );
}