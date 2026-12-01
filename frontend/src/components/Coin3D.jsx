// A thick gold coin that spins in 3D (pure CSS, no extra library)
export default function Coin3D({ size = 96, className = '' }) {
  return (
    <div className={`coin3d ${className}`} style={{ '--coin': `${size}px` }} aria-hidden="true">
      <div className="coin-spin">
        {Array.from({ length: 11 }, (_, i) => (
          <i key={i} className="coin-edge" style={{ '--z': i - 5 }} />
        ))}
        <b className="coin-face front">රු</b>
        <b className="coin-face back">₨</b>
      </div>
    </div>
  );
}
