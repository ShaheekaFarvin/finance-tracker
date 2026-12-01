// The gold chip on the balance card
export default function Chip() {
  return (
    <svg className="metal-chip" viewBox="0 0 48 36" aria-hidden="true">
      <defs>
        <linearGradient id="chip-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9b8" />
          <stop offset="0.5" stopColor="#c8943f" />
          <stop offset="1" stopColor="#f3cd80" />
        </linearGradient>
      </defs>
      <rect width="48" height="36" rx="7" fill="url(#chip-gold)" />
      <path d="M0 12H15V24H0M48 12H33V24H48M15 6Q24 2 33 6V30Q24 34 15 30ZM24 0V4M24 32V36" fill="none" stroke="#6d4a17" strokeWidth="1.2" />
    </svg>
  );
}
