import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import { MONTHS, money } from '../utils/format';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import MiniStat from '../components/MiniStat';
import Segmented from '../components/Segmented';

// Today as YYYY-MM-DD (local time)
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// '2026-11-14' -> 'Today' / 'Yesterday' / 'Sat, 8 Nov 2026'
const dateLabel = (str) => {
  const [y, m, d] = str.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diff = Math.round((midnight - date) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return `${date.toLocaleDateString('en-US', { weekday: 'short' })}, ${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
};

const emptyForm = () => ({ category_id: '', amount: '', description: '', transaction_date: today() });
const emptyFilters = { search: '', type: '', category_id: '', from: '', to: '' };

export default function Transactions() {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [form, setForm] = useState(emptyForm());
  const [formType, setFormType] = useState('expense'); // decides which categories the form shows
  const [editId, setEditId] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0); // change this number to fetch the list again

  // Categories for the dropdowns (load once)
  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data))
      .catch((err) => setErrors(getErrors(err)));
  }, []);

  // READ: fetch transactions whenever filters change (small delay while typing)
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/transactions', { params: filters });
        if (!cancelled) setTransactions(res.data);
      } catch (err) {
        if (!cancelled) setErrors(getErrors(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [filters, reload]);

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFilterChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const changeFormType = (type) => {
    setFormType(type);
    setForm((f) => ({ ...f, category_id: '' })); // the old category belongs to the other type
  };

  const resetForm = () => {
    setForm(emptyForm());
    setEditId(null);
  };

  // CREATE or UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Frontend validation (backend validates again)
    const problems = [];
    if (!form.category_id) problems.push('Choose a category');
    if (!(Number(form.amount) > 0)) problems.push('Amount must be greater than 0');
    if (!form.transaction_date) problems.push('Choose a date');
    if (form.description.length > 255) problems.push('Description can be at most 255 characters');
    if (problems.length) return setErrors(problems);

    setErrors([]);
    const payload = {
      category_id: Number(form.category_id),
      amount: Number(form.amount),
      description: form.description.trim(),
      transaction_date: form.transaction_date,
    };

    try {
      if (editId) await api.put(`/transactions/${editId}`, payload);
      else await api.post('/transactions', payload);
      resetForm();
      setReload((n) => n + 1);
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  // Fill the form with the row's data
  const startEdit = (t) => {
    setEditId(t.transaction_id);
    setFormType(t.type);
    setForm({
      category_id: String(t.category_id),
      amount: String(t.amount),
      description: t.description || '',
      transaction_date: t.transaction_date,
    });
    setErrors([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // DELETE
  const handleDelete = async (t) => {
    if (!window.confirm(`Delete this ${t.category} transaction?`)) return;
    setErrors([]);
    try {
      await api.delete(`/transactions/${t.transaction_id}`);
      if (editId === t.transaction_id) resetForm();
      setReload((n) => n + 1);
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  // Totals of the rows currently shown
  const income = transactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  // Group the (already sorted) rows by day
  const groups = transactions.reduce((acc, t) => {
    const last = acc[acc.length - 1];
    if (last && last.date === t.transaction_date) last.items.push(t);
    else acc.push({ date: t.transaction_date, items: [t] });
    return acc;
  }, []);

  const formCats = categories.filter((c) => c.type === formType);
  const filterCats = categories.filter((c) => !filters.type || c.type === filters.type);

  return (
    <div className="stagger">
      <PageHeader icon="transactions" title="Transactions" subtitle="Record every rupee that comes in and goes out." />

      <div className="mini-stats">
        <MiniStat icon="wallet" label="Income" value={money(income)} tone="income" />
        <MiniStat icon="card" label="Expenses" value={money(expense)} tone="expense" />
        <MiniStat icon="scale" label="Balance" value={money(income - expense)} />
        <MiniStat icon="list" label="Transactions" value={transactions.length} />
      </div>

      {/* ---------- Add / Edit form ---------- */}
      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="form-head">
          <div className="card-head">
            <span className="head-icon">
              <Icon name={editId ? 'edit' : 'plus'} />
            </span>
            <h3>{editId ? 'Edit transaction' : 'Add transaction'}</h3>
          </div>
          <Segmented
            value={formType}
            onChange={changeFormType}
            options={[
              { value: 'expense', label: 'Expense', tone: 'expense' },
              { value: 'income', label: 'Income', tone: 'income' },
            ]}
          />
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Category</span>
            <select name="category_id" value={form.category_id} onChange={handleFormChange}>
              <option value="">Select {formType} category</option>
              {formCats.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Amount</span>
            <div className="input-prefix">
              <i>LKR</i>
              <input
                type="number"
                name="amount"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={handleFormChange}
                placeholder="0.00"
              />
            </div>
          </label>

          <label className="field">
            <span>Date</span>
            <input type="date" name="transaction_date" value={form.transaction_date} onChange={handleFormChange} />
          </label>

          <label className="field wide">
            <span>Description (optional)</span>
            <input
              type="text"
              name="description"
              maxLength={255}
              value={form.description}
              onChange={handleFormChange}
              placeholder="e.g. Weekly groceries"
            />
          </label>
        </div>

        <div className="form-buttons">
          <button className="btn btn-small">{editId ? 'Save changes' : 'Add transaction'}</button>
          {editId && (
            <button type="button" className="btn btn-small" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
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

      {/* ---------- Filters ---------- */}
      <div className="card filter-bar">
        <div className="filter-top">
          <div className="input-icon">
            <Icon name="search" />
            <input name="search" value={filters.search} onChange={handleFilterChange} placeholder="Search description..." />
          </div>
          <Segmented
            value={filters.type}
            onChange={(v) => setFilters({ ...filters, type: v, category_id: '' })}
            options={[
              { value: '', label: 'All' },
              { value: 'income', label: 'Income', tone: 'income' },
              { value: 'expense', label: 'Expense', tone: 'expense' },
            ]}
          />
        </div>

        <div className="filter-grid">
          <label className="field">
            <span>Category</span>
            <select name="category_id" value={filters.category_id} onChange={handleFilterChange}>
              <option value="">All categories</option>
              {filterCats.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>From</span>
            <input type="date" name="from" value={filters.from} onChange={handleFilterChange} />
          </label>
          <label className="field">
            <span>To</span>
            <input type="date" name="to" value={filters.to} onChange={handleFilterChange} />
          </label>
          <div className="filter-clear">
            <button type="button" className="btn btn-small" onClick={() => setFilters(emptyFilters)}>
              Clear filters
            </button>
          </div>
        </div>
      </div>

      {/* ---------- List grouped by day ---------- */}
      {loading ? (
        <p className="muted">Loading...</p>
      ) : transactions.length === 0 ? (
        <div className="card empty-state">
          <span className="empty-icon">
            <Icon name="list" />
          </span>
          <strong>No transactions found</strong>
          <p className="muted">Add your first transaction above or change the filters.</p>
        </div>
      ) : (
        <div className="card tx-card">
          {groups.map((g) => {
            const net = g.items.reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
            return (
              <div className="tx-group" key={g.date}>
                <div className="day-head">
                  <span>{dateLabel(g.date)}</span>
                  <small className={net >= 0 ? 'text-income' : 'text-expense'}>
                    {net >= 0 ? '+' : '-'} {money(Math.abs(net))}
                  </small>
                </div>

                <div className="tx-list">
                  {g.items.map((t) => (
                    <div className="tx-row" key={t.transaction_id}>
                      <span className={`recent-dot dot-${t.type}`}>
                        <Icon name={t.type === 'income' ? 'arrowDown' : 'arrowUp'} />
                      </span>
                      <div className="tx-info">
                        <strong>{t.description || t.category}</strong>
                        <span className={`tag tag-${t.type}`}>{t.category}</span>
                      </div>
                      <span className={`amount text-${t.type}`}>
                        {t.type === 'income' ? '+' : '-'} {money(t.amount)}
                      </span>
                      <div className="row-actions">
                        <button className="icon-action" title="Edit" aria-label="Edit" onClick={() => startEdit(t)}>
                          <Icon name="edit" />
                        </button>
                        <button className="icon-action danger" title="Delete" aria-label="Delete" onClick={() => handleDelete(t)}>
                          <Icon name="trash" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}