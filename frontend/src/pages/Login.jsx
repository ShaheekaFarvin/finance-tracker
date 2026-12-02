import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getErrors } from '../api';
import AuthShell from '../components/AuthShell';
import Errors from '../components/Errors';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const { requestLoginOtp, verifyLoginOtp } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState([]);
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation (backend validates again)
    const problems = [];
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) problems.push('Enter a valid email');
    if (!form.password) problems.push('Password is required');
    if (otpSent && !/^\d{6}$/.test(otp)) problems.push('Enter the 6-digit OTP');
    if (problems.length) return setErrors(problems);

    setErrors([]);
    setLoading(true);
    try {
      if (!otpSent) {
        await requestLoginOtp(form.email.trim(), form.password);
        setOtpSent(true);
      } else {
        await verifyLoginOtp(form.email.trim(), form.password, otp);
        navigate('/');
      }
    } catch (err) {
      setErrors(getErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to see your money.">
      <form onSubmit={handleSubmit} noValidate>
        <Errors list={errors} />

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            autoComplete="email"
          />
        </label>

        <label className="field">
          <span>Password</span>
          <PasswordInput
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Your password"
            autoComplete="current-password"
          />
        </label>

        {otpSent && (
          <label className="field">
            <span>Verification code</span>
            <input
              type="text"
              name="otp"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter 6-digit OTP"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
            />
          </label>
        )}

        <button className="btn btn-block" disabled={loading}>
          {loading ? (otpSent ? 'Verifying...' : 'Sending OTP...') : (otpSent ? 'Verify & log in' : 'Send OTP')}
        </button>
        {otpSent && (
          <button type="button" className="btn btn-block" disabled={loading} onClick={async () => {
            setErrors([]); setLoading(true);
            try { await requestLoginOtp(form.email.trim(), form.password); setOtp(''); }
            catch (err) { setErrors(getErrors(err)); }
            finally { setLoading(false); }
          }}>Resend OTP</button>
        )}

        <p className="switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}