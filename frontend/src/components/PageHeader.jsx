import Icon from './Icon';

// Title row used at the top of every page: glowing icon + title + subtitle (+ optional actions)
export default function PageHeader({ icon, title, subtitle, children }) {
  return (
    <div className="page-head">
      <span className="page-icon">
        <Icon name={icon} />
      </span>
      <div className="page-titles">
        <h1>{title}</h1>
        <p className="muted">{subtitle}</p>
      </div>
      {children && <div className="page-actions">{children}</div>}
    </div>
  );
}