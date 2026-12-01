import Coin3D from './Coin3D';

// Depth layer behind the pages: perspective grid floor and floating coins
export default function Scene3D() {
  return (
    <div className="scene3d" aria-hidden="true">
      <div className="grid-floor" />
      <Coin3D size={64} className="float f1" />
      <Coin3D size={40} className="float f2" />
      <Coin3D size={28} className="float f3" />
      <span className="orb o1" />
      <span className="orb o2" />
    </div>
  );
}
