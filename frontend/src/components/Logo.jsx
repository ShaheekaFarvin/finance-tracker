// Finance Tracker logo: rising bars + a gold coin on a green badge
export default function Logo({ size = 36 }) {
  return (
    <svg
      className="logo"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Finance Tracker logo"
    >
      <defs>
        <linearGradient id="ftBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a8a63" />
          <stop offset="1" stopColor="#1f3d2b" />
        </linearGradient>
        <linearGradient id="ftCoin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e39a" />
          <stop offset="1" stopColor="#c79a2e" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#ftBg)" />
      <rect x="12" y="38" width="9" height="14" rx="3" fill="#c9ddc9" />
      <rect x="25" y="30" width="9" height="22" rx="3" fill="#c9ddc9" />
      <rect x="38" y="22" width="9" height="30" rx="3" fill="#c9ddc9" />
      <circle cx="46" cy="17" r="11" fill="url(#ftCoin)" stroke="#a97f1f" strokeWidth="1.5" />
      <circle cx="46" cy="17" r="7" fill="none" stroke="#a97f1f" strokeWidth="1.4" opacity="0.6" />
      <path d="M42 12.5a7 7 0 0 1 4-2" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" fill="none" opacity="0.7" />
    </svg>
  );
}