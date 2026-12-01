export default function Errors({ list }) {
  if (!list || list.length === 0) return null;
  return (
    <div className="error-box" role="alert">
      {list.map((e) => (
        <div key={e}>{e}</div>
      ))}
    </div>
  );
}
