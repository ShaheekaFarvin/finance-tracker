// Finora mark: rising bars with an arrow, in gold
export default function Logo({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Finora logo">
      <defs>
        <linearGradient id="finoraGold" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#b9822f" />
          <stop offset="1" stopColor="#ffdc9a" />
        </linearGradient>
      </defs>
      <g fill="url(#finoraGold)">
        <rect x="6" y="46" width="11" height="14" rx="2" />
        <rect x="22" y="38" width="11" height="22" rx="2" />
        <rect x="38" y="28" width="11" height="32" rx="2" />
      </g>
      <path d="M5 37C20 33 35 24 49 8M38 8h12v12" fill="none" stroke="url(#finoraGold)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
