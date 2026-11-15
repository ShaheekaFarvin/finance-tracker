import Icon from './Icon';

// Small glass tile: round icon + label + value
export default function MiniStat({ icon, label, value, tone = '' }) {
  return (
    <div className={`mini-stat ${tone}`}>
      <span className="mini-icon">
        <Icon name={icon} />
      </span>
      <div>
        <small>{label}</small>
        <strong>{value}</strong>
      </div>
    </div>
  );
}