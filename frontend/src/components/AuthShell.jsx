import Logo from './Logo';
import Coin3D from './Coin3D';
import Scene3D from './Scene3D';
import Icon from './Icon';
import { GlowLine } from './charts';

const FEATURES = [
  { icon: 'transactions', title: 'Track every rupee', text: 'Record income and expenses in seconds.' },
  { icon: 'budgets', title: 'Stay within budget', text: 'Monthly limits with smart alerts.' },
  { icon: 'trendUp', title: 'See the full picture', text: 'Charts that show where your money goes.' },
];

// Login and Register pages: a product panel on the left (desktop) + the form on the right
export default function AuthShell({ children }) {
  return (
    <div className="auth-page">
      <Scene3D />
      <div className="auth-shell">
        <aside className="auth-hero">
          <div className="brand">
            <Logo size={46} />
            <span>Finance Tracker</span>
          </div>

          <h2>
            Take control of
            <br />
            your money.
          </h2>
          <p className="muted">Income, expenses and budgets in one beautiful place.</p>

          <ul className="auth-features">
            {FEATURES.map((f) => (
              <li key={f.title}>
                <span className="feature-icon">
                  <Icon name={f.icon} />
                </span>
                <div>
                  <strong>{f.title}</strong>
                  <span>{f.text}</span>
                </div>
              </li>
            ))}
          </ul>

          <div className="auth-stage" aria-hidden="true">
            <span className="orbit" />
            <span className="orbit two" />
            <Coin3D size={118} />
          </div>

          <div className="auth-chart">
            <GlowLine values={[3, 5, 4, 7, 6, 9]} />
          </div>
        </aside>

        <div className="auth-main">{children}</div>
      </div>
    </div>
  );
}