import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';

const money = (n) =>
  new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR' }).format(n);

// Today as YYYY-MM-DD (local time)
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};

const emptyForm = () => ({
  category_id: '',
  amount: '',
  description: '',
  transaction_date: today(),
});

const emptyFilters = { search: '', type: '', category_id: '', from: '', to: '' };

export default function Transactions() {
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [form, setForm] = useState(emptyForm());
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
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const incomeCats = categories.filter((c) => c.type === 'income');
  const expenseCats = categories.filter((c) => c.type === 'expense');

  return (
    <div className="stagger">
      <div>
        <h1>Transactions</h1>
        <p className="muted">Record every rupee that comes in and goes out.</p>
      </div>

      {/* ---------- Add / Edit form ---------- */}
      <form className="card" onSubmit={handleSubmit} noValidate>
        <h3>{editId ? 'Edit transaction' : 'Add transaction'}</h3>

        <div className="form-grid">
          <label className="field">
            <span>Category</span>
            <select name="category_id" value={form.category_id} onChange={handleFormChange}>
              <option value="">Select category</option>
              <optgroup label="Income">
                {incomeCats.map((c) => (
                  <option key={c.category_id} value={c.category_id}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Expense">
                {expenseCats.map((c) => (
                  <option key={c.category_id} value={c.category_id}>
                    {c.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>

          <label className="field">
            <span>Amount (LKR)</span>
            <input
              type="number"
              name="amount"
              min="0"
              step="0.01"
              value={form.amount}
              onChange={handleFormChange}
              placeholder="0.00"
            />
          </label>

          <label className="field">
            <span>Date</span>
            <input
              type="date"
              name="transaction_date"
              value={form.transaction_date}
              onChange={handleFormChange}
            />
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
      <div className="card">
        <h3>Filter and search</h3>
        <div className="form-grid">
          <label className="field">
            <span>Search</span>
            <input
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search description"
            />
          </label>

          <label className="field">
            <span>Type</span>
            <select name="type" value={filters.type} onChange={handleFilterChange}>
              <option value="">All</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
          </label>

          <label className="field">
            <span>Category</span>
            <select name="category_id" value={filters.category_id} onChange={handleFilterChange}>
              <option value="">All</option>
              {categories.map((c) => (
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

          <div>
            <button type="button" className="btn btn-small" onClick={() => setFilters(emptyFilters)}>
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Totals ---------- */}
      <div className="stats">
        <span>{transactions.length} transactions</span>
        <span className="text-income">Income: {money(income)}</span>
        <span className="text-expense">Expense: {money(expense)}</span>
        <span>Balance: {money(income - expense)}</span>
      </div>

      {/* ---------- List ---------- */}
      {loading ? (
        <p className="muted">Loading...</p>
      ) : transactions.length === 0 ? (
        <div className="card">
          <p className="muted empty">No transactions found.</p>
        </div>
      ) : (
        <div className="list">
          {transactions.map((t) => (
            <div className="list-item" key={t.transaction_id}>
              <div className="tx-main">
                <span className="item-name">{t.description || t.category}</span>
                <div className="tx-meta">
                  <span className={`tag tag-${t.type}`}>{t.category}</span>
                  <span>{t.transaction_date}</span>
                </div>
              </div>

              <div className="tx-right">
                <span className={`amount text-${t.type}`}>
                  {t.type === 'income' ? '+' : '-'} {money(t.amount)}
                </span>
                <div className="actions">
                  <button className="btn btn-small" onClick={() => startEdit(t)}>
                    Edit
                  </button>
                  <button className="btn btn-small btn-danger" onClick={() => handleDelete(t)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}