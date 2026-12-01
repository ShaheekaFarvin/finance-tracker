import { useState } from 'react';

export default function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="affix">
      <input {...props} type={show ? 'text' : 'password'} />
      <button type="button" className="affix-btn" onClick={() => setShow((s) => !s)} aria-pressed={show}>
        {show ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
