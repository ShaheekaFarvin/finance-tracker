// Pill switch, e.g.  [ All | Income | Expense ]
export default function Segmented({ value, onChange, options }) {
  return (
    <div className="segmented" role="group">
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          className={`seg ${value === o.value ? 'active' : ''} ${o.tone || ''}`}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}