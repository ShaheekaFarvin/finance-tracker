import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import MonthNav from '../components/MonthNav';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import { Ring } from '../components/charts';

const now = new Date();

// Whole rupees on the cards (shorter, so the text fits)
const moneyWhole = (n) =>
  new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 0 }).format(n);

const stateOf = (b) => (b.over_budget ? 'over' : b.percent_used >= 80 ? 'warn' : 'ok');
const toneOf = (state) => (state === 'over' ? 'red' : state === 'warn' ? 'orange' : 'teal');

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

  // Totals for the summary card
  const totalLimit = budgets.reduce((sum, b) => sum + b.monthly_limit, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalPct = totalLimit > 0 ? Math.round((totalSpent / totalLimit) * 100) : 0;
  const totalTone = totalPct >= 100 ? 'red' : totalPct >= 80 ? 'orange' : 'blue';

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

  return (
    <div className="stagger">
      <PageHeader icon="budgets" title="Budgets" subtitle="Set a monthly limit for each expense category.">
        <MonthNav period={period} onChange={setPeriod} />
      </PageHeader>

      {budgets.length > 0 && (
        <div className="card budget-summary">
          <Ring value={totalPct} size={112} stroke={10} tone={totalTone}>
            <span className="ring-pct small">{totalPct}%</span>
            <span className="ring-sub">used</span>
          </Ring>
          <div className="summary-numbers">
            <div>
              <small>Budgeted</small>
              <strong>{moneyWhole(totalLimit)}</strong>
            </div>
            <div>
              <small>Spent</small>
              <strong className="text-expense">{moneyWhole(totalSpent)}</strong>
            </div>
            <div>
              <small>{totalLimit - totalSpent >= 0 ? 'Remaining' : 'Over by'}</small>
              <strong className={totalLimit - totalSpent >= 0 ? 'text-income' : 'text-expense'}>
                {moneyWhole(Math.abs(totalLimit - totalSpent))}
              </strong>
            </div>
          </div>
        </div>
      )}

      <form className="card form-row" onSubmit={handleAdd} noValidate>
        <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
          <option value="">{available.length ? 'Select category' : 'All categories have budgets'}</option>
          {available.map((c) => (
            <option key={c.category_id} value={c.category_id}>
              {c.name}
            </option>
          ))}
        </select>
        <div className="input-prefix grow">
          <i>LKR</i>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.monthly_limit}
            onChange={(e) => setForm({ ...form, monthly_limit: e.target.value })}
            placeholder="Monthly limit"
          />
        </div>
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
        <div className="card empty-state">
          <span className="empty-icon">
            <Icon name="budgets" />
          </span>
          <strong>No budgets for this month yet</strong>
          <p className="muted">Pick a category and a limit above to create your first budget.</p>
        </div>
      ) : (
        <div className="grid budget-grid">
          {budgets.map((b) => {
            const state = stateOf(b);
            return (
              <div className="card budget-card" key={b.budget_id}>
                <Ring value={Math.min(b.percent_used, 100)} size={92} stroke={9} tone={toneOf(state)}>
                  <span className="ring-pct tiny">{b.percent_used}%</span>
                </Ring>

                <div className="budget-info">
                  <div className="budget-title">
                    <strong>{b.category}</strong>
                    <span className={`tag ${state === 'over' ? 'tag-expense' : state === 'warn' ? 'tag-warn' : 'tag-income'}`}>
                      {state === 'over' ? 'Over' : state === 'warn' ? 'Close' : 'On track'}
                    </span>
                  </div>

                  {editId === b.budget_id ? (
                    <div className="budget-edit">
                      <div className="input-prefix">
                        <i>LKR</i>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editLimit}
                          onChange={(e) => setEditLimit(e.target.value)}
                          autoFocus
                        />
                      </div>
                      <div className="row-actions">
                        <button className="icon-action ok" title="Save" aria-label="Save" onClick={() => saveEdit(b.budget_id)}>
                          <Icon name="check" />
                        </button>
                        <button className="icon-action" title="Cancel" aria-label="Cancel" onClick={() => setEditId(null)}>
                          <Icon name="x" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="budget-sub">
                        {moneyWhole(b.spent)} of {moneyWhole(b.monthly_limit)}
                      </p>
                      <p className={`budget-left ${b.over_budget ? 'text-expense' : 'text-income'}`}>
                        {b.over_budget ? `Over by ${moneyWhole(-b.remaining)}` : `${moneyWhole(b.remaining)} left`}
                      </p>
                      <div className="row-actions">
                        <button className="icon-action" title="Edit limit" aria-label="Edit limit" onClick={() => startEdit(b)}>
                          <Icon name="edit" />
                        </button>
                        <button className="icon-action danger" title="Delete" aria-label="Delete" onClick={() => handleDelete(b)}>
                          <Icon name="trash" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}