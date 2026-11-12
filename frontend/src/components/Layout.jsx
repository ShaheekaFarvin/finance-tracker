import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Top bar + navigation shown on every logged-in page.
// <Outlet /> is where the current page (Dashboard, Categories...) appears.
export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="topbar">
        <div className="brand">💰 Finance Tracker</div>

        <nav className="nav">
          <NavLink to="/" end>
            Dashboard
          </NavLink>
          <NavLink to="/transactions">Transactions</NavLink>
          <NavLink to="/budgets">Budgets</NavLink>
          <NavLink to="/categories">Categories</NavLink>
        </nav>

        <div className="topbar-right">
          <span className="muted">Hi, {user?.name}</span>
          <button className="btn btn-small btn-outline" onClick={logout}>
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