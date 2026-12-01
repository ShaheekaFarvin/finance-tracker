import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api, { getErrors } from '../api';
import Icon from '../components/Icon';
import Errors from '../components/Errors';
import Segmented from '../components/Segmented';
import { categoryIcon, isoDate } from '../utils/format';

// Full screen "Add Transaction"; also edits one passed in from the list
export default function AddTransaction() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const tx = useLocation().state?.tx;
  const [type, setType] = useState(tx?.type || (params.get('type') === 'income' ? 'income' : 'expense'));
  const [form, setForm] = useState({
    category_id: tx?.category_id || '',
    amount: tx ? String(tx.amount) : '',
    description: tx?.description || '',
    transaction_date: tx?.transaction_date || isoDate(),
  });
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data))
      .catch((err) => setErrors(getErrors(err)));
  }, []);

  const back = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'));

  const submit = async (e) => {
    e.preventDefault();
    const problems = [];
    if (!(Number(form.amount) > 0)) problems.push('Amount must be greater than 0');
    if (!form.category_id) problems.push('Choose a category');
    if (!form.transaction_date) problems.push('Choose a date');
    if (problems.length) return setErrors(problems);

    setErrors([]);
    setSaving(true);
    const payload = { ...form, category_id: Number(form.category_id), amount: Number(form.amount), description: form.description.trim() };
    try {
      if (tx) await api.put(`/transactions/${tx.transaction_id}`, payload);
      else await api.post('/transactions', payload);
      back();
    } catch (err) {
      setErrors(getErrors(err));
      setSaving(false);
    }
  };

  return (
    <div className="narrow">
      <header className="screen-head centred">
        <button type="button" className="icon-btn" onClick={back} aria-label="Back">
          <Icon name="left" />
        </button>
        <h1>{tx ? 'Edit Transaction' : 'Add Transaction'}</h1>
      </header>

      <form onSubmit={submit} noValidate>
        <Segmented
          label="Transaction type"
          value={type}
          onChange={(v) => {
            setType(v);
            setForm({ ...form, category_id: '' });
          }}
          options={[
            { value: 'expense', label: 'Expense' },
            { value: 'income', label: 'Income' },
          ]}
        />
        <Errors list={errors} />
        <label className="amount-box">
          <span>Amount</span>
          <div>
            <b>Rs.</b>
            <input type="number" name="amount" min="0" step="0.01" inputMode="decimal" placeholder="0.00" style={{ width: `${Math.max(String(form.amount).length, 4) + 1}ch` }} value={form.amount} onChange={change} autoFocus />
          </div>
        </label>

        <fieldset className="cat-grid">
          <legend className="sr-only">Category</legend>
          {categories
            .filter((c) => c.type === type)
            .map((c) => (
              <label key={c.category_id}>
                <input type="radio" name="category_id" className="sr-only" value={c.category_id} checked={Number(form.category_id) === c.category_id} onChange={change} />
                <span>
                  <Icon name={categoryIcon(c.name)} />
                </span>
                {c.name}
              </label>
            ))}
        </fieldset>

        <label className="field">
          <span>Date</span>
          <input type="date" name="transaction_date" value={form.transaction_date} onChange={change} />
        </label>
        <label className="field">
          <span>Note (optional)</span>
          <input name="description" maxLength={255} placeholder="Restaurant, fuel, salary…" value={form.description} onChange={change} />
        </label>
        <button className="btn btn-block" disabled={saving}>
          {tx ? 'Save changes' : `Add ${type}`}
        </button>
      </form>
    </div>
  );
}
