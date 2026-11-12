import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import MonthNav from '../components/MonthNav';
import { money } from '../utils/format';

const now = new Date();

export default function Budgets() {
  const [period, setPeriod] = useState({ month: now.getMonth() + 1, year: now.getFullYear() });
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]); // expense categories only
  const [form, setForm] = useState({ category_id: '', monthly_limit: '' });
  const [editId, setEditId] = useState(null);
  const [editLimit, setEditLimit] = useState('');
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0); // change this number to fetch again

  // Expense categories for the dropdown (load once)
  useEffect(() => {
    api
      .get('/categories', { params: { type: 'expense' } })
      .then((res) => setCategories(res.data))
      .catch((err) => setErrors(getErrors(err)));
  }, []);

  // READ: budgets of the selected month (with spent amount from the backend)
  useEffect(() => {
    let cancelled = false;
    api
      .get('/budgets', { params: period })
      .then((res) => {
        if (!cancelled) setBudgets(res.data);
      })
      .catch((err) => {
        if (!cancelled) setErrors(getErrors(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [period, reload]);

  // Only categories that do not have a budget this month yet
  const available = categories.filter((c) => !budgets.some((b) => b.category_id === c.category_id));

  // CREATE
  const handleAdd = async (e) => {
    e.preventDefault();
    const problems = [];
    if (!form.category_id) problems.push('Choose a category');
    if (!(Number(form.monthly_limit) > 0)) problems.push('Monthly limit must be greater than 0');
    if (problems.length) return setErrors(problems);

    setErrors([]);
    try {
      await api.post('/budgets', {
        category_id: Number(form.category_id),
        monthly_limit: Number(form.monthly_limit),
        month: period.month,
        year: period.year,
      });
      setForm({ category_id: '', monthly_limit: '' });
      setReload((n) => n + 1);
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  // UPDATE (limit only)
  const startEdit = (b) => {
    setEditId(b.budget_id);
    setEditLimit(String(b.monthly_limit));
    setErrors([]);
  };

  const saveEdit = async (id) => {
    if (!(Number(editLimit) > 0)) return setErrors(['Monthly limit must be greater than 0']);
    setErrors([]);
    try {
      await api.put(`/budgets/${id}`, { monthly_limit: Number(editLimit) });
      setEditId(null);
      setReload((n) => n + 1);
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  // DELETE
  const handleDelete = async (b) => {
    if (!window.confirm(`Delete the ${b.category} budget?`)) return;
    setErrors([]);
    try {
      await api.delete(`/budgets/${b.budget_id}`);
      setReload((n) => n + 1);
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  const barClass = (pct) => (pct >= 100 ? 'over' : pct >= 80 ? 'warn' : '');

  return (
    <div className="stagger">
      <div>
        <h1>Budgets</h1>
        <p className="muted">Set a monthly limit for each expense category.</p>
      </div>

      <MonthNav period={period} onChange={setPeriod} />

      <form className="card form-row" onSubmit={handleAdd} noValidate>
        <select
          value={form.category_id}
          onChange={(e) => setForm({ ...form, category_id: e.target.value })}
        >
          <option value="">{available.length ? 'Select category' : 'All categories have budgets'}</option>
          {available.map((c) => (
            <option key={c.category_id} value={c.category_id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          step="0.01"
          value={form.monthly_limit}
          onChange={(e) => setForm({ ...form, monthly_limit: e.target.value })}
          placeholder="Monthly limit (LKR)"
        />
        <button className="btn btn-small">Add budget</button>
      </form>

      {errors.length > 0 && (
        <div>
          <div className="error-box">
            {errors.map((e) => (
              <div key={e}>{e}</div>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <p className="muted">Loading...</p>
      ) : budgets.length === 0 ? (
        <div className="card">
          <p className="muted empty">No budgets for this month yet.</p>
        </div>
      ) : (
        <div className="grid">
          {budgets.map((b) => (
            <div className="card" key={b.budget_id}>
              <div className="budget-head">
                <span className="item-name">{b.category}</span>
                <span className={`tag ${b.over_budget ? 'tag-expense' : b.percent_used >= 80 ? 'tag-warn' : 'tag-income'}`}>
                  {b.over_budget ? 'Over budget' : `${b.percent_used}% used`}
                </span>
              </div>

              <div className="progress">
                <div
                  className={`progress-fill ${barClass(b.percent_used)}`}
                  style={{ width: `${Math.min(b.percent_used, 100)}%` }}
                />
              </div>

              {editId === b.budget_id ? (
                <div className="budget-edit">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editLimit}
                    onChange={(e) => setEditLimit(e.target.value)}
                    autoFocus
                  />
                  <div className="actions">
                    <button className="btn btn-small" onClick={() => saveEdit(b.budget_id)}>
                      Save
                    </button>
                    <button className="btn btn-small" onClick={() => setEditId(null)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="budget-meta">
                    <span>Spent {money(b.spent)}</span>
                    <span>Limit {money(b.monthly_limit)}</span>
                  </div>
                  <div className={`budget-left ${b.over_budget ? 'text-expense' : 'text-income'}`}>
                    {b.over_budget ? `Over by ${money(-b.remaining)}` : `${money(b.remaining)} left`}
                  </div>
                  <div className="actions">
                    <button className="btn btn-small" onClick={() => startEdit(b)}>
                      Edit
                    </button>
                    <button className="btn btn-small btn-danger" onClick={() => handleDelete(b)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}