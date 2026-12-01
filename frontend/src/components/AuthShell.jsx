import { Link } from 'react-router-dom';
import Logo from './Logo';
import Wave from './Wave';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="auth">
      <Wave className="auth-wave" />
      <main className="auth-card">
        <Link to="/welcome" className="brand">
          <Logo size={40} />
          <span className="wordmark">Finora</span>
        </Link>
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
        {children}
      </main>
    </div>
  );
}
