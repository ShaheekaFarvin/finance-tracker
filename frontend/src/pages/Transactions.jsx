import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrors } from '../api';
import Icon from '../components/Icon';
import Segmented from '../components/Segmented';
import TxRow from '../components/TxRow';
import Confirm from '../components/Confirm';
import Errors from '../components/Errors';
import { dayLabel, money } from '../utils/format';

const emptyFilters = { search: '', type: '', category_id: '', from: '', to: '' };

export default function Transactions() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [searching, setSearching] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data))
      .catch((err) => setErrors(getErrors(err)));
  }, []);

  // small delay so we don't send a request for every key press
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await api.get('/transactions', { params: filters });
        if (!cancelled) {
          setTransactions(res.data);
          setErrors([]);
        }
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

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  const filtered = Object.values(filters).some(Boolean);

  const remove = async () => {
    const target = removing;
    setRemoving(null);
    try {
      await api.delete(`/transactions/${target.transaction_id}`);
      setReload((n) => n + 1);
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  const groups = transactions.reduce((acc, t) => {
    const last = acc[acc.length - 1];
    if (last && last.date === t.transaction_date) last.items.push(t);
    else acc.push({ date: t.transaction_date, items: [t] });
    return acc;
  }, []);

  const edit = (t) => navigate('/add', { state: { tx: t } });
  const toggleSearch = () => {
    if (searching) setFilters(emptyFilters);
    setSearching(!searching);
  };

  return (
    <>
      <header className="screen-head">
        <h1>Transactions</h1>
        <button type="button" className="icon-btn" onClick={toggleSearch} aria-expanded={searching} aria-label="Search and filter">
          <Icon name={searching ? 'x' : 'search'} />
        </button>
      </header>

      <Segmented
        label="Type"
        value={filters.type}
        onChange={(v) => setFilters({ ...filters, type: v, category_id: '' })}
        options={[
          { value: '', label: 'All' },
          { value: 'income', label: 'Income' },
          { value: 'expense', label: 'Expenses' },
        ]}
      />

      {searching && (
        <section className="card filters" aria-label="Search and filter">
          <div className="filter-top">
            <div className="search">
              <Icon name="search" />
              <input name="search" value={filters.search} onChange={change} placeholder="Search descriptions" aria-label="Search descriptions" autoFocus />
            </div>
          </div>
          <div className="filter-grid">
            <label className="field">
              <span>Category</span>
              <select name="category_id" value={filters.category_id} onChange={change}>
                <option value="">All categories</option>
                {categories
                  .filter((c) => !filters.type || c.type === filters.type)
                  .map((c) => (
                    <option key={c.category_id} value={c.category_id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="field">
              <span>From</span>
              <input type="date" name="from" value={filters.from} onChange={change} />
            </label>
            <label className="field">
              <span>To</span>
              <input type="date" name="to" value={filters.to} onChange={change} />
            </label>
            <button type="button" className="btn btn-ghost" onClick={() => setFilters(emptyFilters)} disabled={!filtered}>
              Clear filters
            </button>
          </div>
        </section>
      )}

      <Errors list={errors} />

      {loading ? (
        <div className="skeleton" aria-label="Loading" />
      ) : transactions.length === 0 ? (
        <div className="card empty-state">
          <Icon name="list" />
          <strong>{filtered ? 'Nothing matches these filters' : 'No transactions yet'}</strong>
          <p className="muted">{filtered ? 'Clear the filters to see everything.' : 'Press + to add your first one.'}</p>
        </div>
      ) : (
        <div className="tx-days">
          {groups.map((g) => (
            <section key={g.date}>
              <h2>{dayLabel(g.date)}</h2>
              {g.items.map((t) => (
                <div className="tx-item" key={t.transaction_id}>
                  <TxRow tx={t} onClick={() => edit(t)} />
                  <button type="button" className="icon-btn danger" aria-label={`Delete ${t.description || t.category}`} onClick={() => setRemoving(t)}>
                    <Icon name="trash" />
                  </button>
                </div>
              ))}
            </section>
          ))}
          {transactions.length === 500 && <p className="muted">Showing the newest 500. Use the date filters to see older ones.</p>}
        </div>
      )}

      {removing && (
        <Confirm
          title="Delete transaction?"
          text={`${removing.description || removing.category}, ${money(removing.amount)}. This cannot be undone.`}
          onClose={() => setRemoving(null)}
          onConfirm={remove}
        />
      )}
    </>
  );
}
