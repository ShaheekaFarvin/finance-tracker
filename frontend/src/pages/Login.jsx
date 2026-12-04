import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { getErrors } from '../api';
import AuthShell from '../components/AuthShell';
import Errors from '../components/Errors';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation (backend validates again)
    const problems = [];
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) problems.push('Enter a valid email');
    if (!form.password) problems.push('Password is required');
    if (problems.length) return setErrors(problems);

    setErrors([]);
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      navigate('/');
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

        <button className="btn btn-block" disabled={loading}>
          {loading ? 'Logging in...' : 'Log in'}
        </button>

        <p className="switch">
          New here? <Link to="/register">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}