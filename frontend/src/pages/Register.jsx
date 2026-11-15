import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrors } from '../api';
import Logo from '../components/Logo';
import AuthShell from '../components/AuthShell';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation (backend validates again)
    const problems = [];
    if (form.name.trim().length < 2) problems.push('Name must be at least 2 characters');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) problems.push('Enter a valid email');
    if (form.password.length < 8) problems.push('Password must be at least 8 characters');
    if (form.password !== form.confirm) problems.push('Passwords do not match');
    if (problems.length) return setErrors(problems);

    setErrors([]);
    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate('/');
    } catch (err) {
      setErrors(getErrors(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <div className="brand auth-brand">
          <Logo size={60} />
          <span>Finance Tracker</span>
        </div>
        <h1>Create your account</h1>
        <p className="muted">Start tracking income, expenses and budgets.</p>

        {errors.length > 0 && (
          <div className="error-box">
            {errors.map((e) => (
              <div key={e}>{e}</div>
            ))}
          </div>
        )}

        <label className="field">
          <span>Full name</span>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            autoComplete="name"
          />
        </label>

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
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            autoComplete="new-password"
          />
        </label>

        <label className="field">
          <span>Confirm password</span>
          <input
            type="password"
            name="confirm"
            value={form.confirm}
            onChange={handleChange}
            placeholder="Repeat password"
            autoComplete="new-password"
          />
        </label>

        <button className="btn" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign up'}
        </button>

        <p className="switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}