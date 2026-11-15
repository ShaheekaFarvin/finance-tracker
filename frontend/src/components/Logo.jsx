// Finance Tracker logo: a glossy gradient badge with a growth coin
// (a ring with a rising arrow inside) and a gold spark.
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
        <linearGradient id="ftBg2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="0.5" stopColor="#4f7bff" />
          <stop offset="1" stopColor="#9b5cf6" />
        </linearGradient>
        <linearGradient id="ftHl2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ftGold2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="1" stopColor="#f5b53d" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="19" fill="url(#ftBg2)" />
      <rect width="64" height="36" rx="19" fill="url(#ftHl2)" />

      {/* coin ring */}
      <circle cx="31" cy="34" r="17" fill="none" stroke="#fff" strokeWidth="3.6" opacity="0.96" />

      {/* rising line with arrow head */}
      <path
        d="M21.5 40 L28 33.5 L33 37.5 L42 27.5"
        fill="none"
        stroke="#fff"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M35.5 27 H42.5 V34"
        fill="none"
        stroke="#fff"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* gold spark */}
      <path
        d="M51 8 L53 13.2 L58.2 15.2 L53 17.2 L51 22.4 L49 17.2 L43.8 15.2 L49 13.2 Z"
        fill="url(#ftGold2)"
      />
    </svg>
  );
}