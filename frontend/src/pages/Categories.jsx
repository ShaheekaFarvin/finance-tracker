import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [form, setForm] = useState({ name: '', type: 'expense' });
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState('');

  // READ
  const load = async () => {
    try {
      const res = await api.get('/categories');
      setCategories(res.data);
    } catch (err) {
      setErrors(getErrors(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data))
      .catch((err) => setErrors(getErrors(err)))
      .finally(() => setLoading(false));
  }, []);

  // CREATE
  const handleAdd = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) return setErrors(['Category name is required']);
    if (name.length > 60) return setErrors(['Name must be 60 characters or less']);

    setErrors([]);
    try {
      await api.post('/categories', { name, type: form.type });
      setForm({ ...form, name: '' });
      load();
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  // UPDATE (name only)
  const startEdit = (c) => {
    setEditId(c.category_id);
    setEditName(c.name);
    setErrors([]);
  };

  const saveEdit = async (id) => {
    const name = editName.trim();
    if (!name) return setErrors(['Category name is required']);
    if (name.length > 60) return setErrors(['Name must be 60 characters or less']);

    setErrors([]);
    try {
      await api.put(`/categories/${id}`, { name });
      setEditId(null);
      load();
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  // DELETE
  const handleDelete = async (c) => {
    if (!window.confirm(`Delete "${c.name}"?`)) return;
    setErrors([]);
    try {
      await api.delete(`/categories/${c.category_id}`);
      load();
    } catch (err) {
      // e.g. "This category has transactions. Delete them first."
      setErrors(getErrors(err));
    }
  };

  const renderCard = (type, title) => {
    const items = categories.filter((c) => c.type === type);

    return (
      <div className="card">
        <h3>{title}</h3>
        <div className="list">
          {items.length === 0 && <p className="muted empty">No categories yet.</p>}

          {items.map((c) => (
            <div className="list-item" key={c.category_id}>
              {editId === c.category_id ? (
                <>
                  <input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    maxLength={60}
                    autoFocus
                  />
                  <div className="actions">
                    <button className="btn btn-small" onClick={() => saveEdit(c.category_id)}>
                      Save
                    </button>
                    <button className="btn btn-small" onClick={() => setEditId(null)}>
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="item-name">{c.name}</span>
                  <div className="actions">
                    <button className="btn btn-small" onClick={() => startEdit(c)}>
                      Edit
                    </button>
                    <button className="btn btn-small btn-danger" onClick={() => handleDelete(c)}>
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="stagger">
      <div>
        <h1>Categories</h1>
        <p className="muted">Organise your income and expenses.</p>
      </div>

      <form className="card form-row" onSubmit={handleAdd} noValidate>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="New category name"
          maxLength={60}
        />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <button className="btn btn-small">Add</button>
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
      ) : (
        <div className="grid grid-2">
          {renderCard('income', 'Income categories')}
          {renderCard('expense', 'Expense categories')}
        </div>
      )}
    </div>
  );
}