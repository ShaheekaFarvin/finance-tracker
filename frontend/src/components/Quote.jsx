import Wave from './Wave';

export default function Quote() {
  return (
    <figure className="quote tilt">
      <Wave />
      <blockquote>“A little planning today, leads to a wealthier tomorrow.”</blockquote>
    </figure>
  );
}
