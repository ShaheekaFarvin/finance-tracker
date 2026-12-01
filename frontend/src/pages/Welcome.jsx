import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import Logo from '../components/Logo';
import Wave from '../components/Wave';
import Icon from '../components/Icon';

export default function Welcome() {
  const { user } = useAuth();
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="welcome">
      <Wave className="welcome-wave" />
      <div className="welcome-top">
        <div className="logo-float">
          <Logo size={92} />
        </div>
        <h1 className="wordmark">Finora</h1>
        <p className="tagline">Track. Plan. Grow.</p>
        <p className="welcome-text">Take control of your finances, build a better tomorrow.</p>
      </div>
      <div className="welcome-actions">
        <Link to="/register" className="btn btn-block">
          Get Started <Icon name="next" />
        </Link>
        <Link to="/login" className="welcome-signin">
          Sign In
        </Link>
      </div>
    </div>
  );
}
