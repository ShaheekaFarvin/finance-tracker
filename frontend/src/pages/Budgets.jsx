import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import MonthNav from '../components/MonthNav';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import Modal from '../components/Modal';
import Confirm from '../components/Confirm';
import Errors from '../components/Errors';
import { Meter } from '../components/charts';
import { budgetState, moneyWhole, MONTHS } from '../utils/format';

const STATUS = { ok: 'On track', warn: 'Close to limit', over: 'Over budget' };

function BudgetForm({ item, available, period, onSaved, onClose }) {
  const [category, setCategory] = useState('');
  const [limit, setLimit] = useState(item ? String(item.monthly_limit) : '');
  const [errors, setErrors] = useState([]);

  const submit = async (e) => {
    e.preventDefault();
    const problems = [];
    if (!item && !category) problems.push('Choose a category');
    if (!(Number(limit) > 0)) problems.push('Monthly limit must be greater than 0');
    if (problems.length) return setErrors(problems);

    try {
      if (item) await api.put(`/budgets/${item.budget_id}`, { monthly_limit: Number(limit) });
      else await api.post('/budgets', { category_id: Number(category), monthly_limit: Number(limit), ...period });
      onSaved();
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  return (
    <Modal title={item ? `${item.category} budget` : `New budget for ${MONTHS[period.month - 1]}`} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Errors list={errors} />
        {!item && (
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">{available.length ? 'Choose one' : 'Every category has a budget'}</option>
              {available.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="field">
          <span>Monthly limit (LKR)</span>
          <input className="big-input" type="number" min="0" step="0.01" inputMode="decimal" placeholder="0.00" value={limit} onChange={(e) => setLimit(e.target.value)} autoFocus />
        </label>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn">{item ? 'Save changes' : 'Add budget'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Budgets() {
  const [period, setPeriod] = useState(() => {
    const now = new Date();
    return { month: now.getMonth() + 1, year: now.getFullYear() };
  });
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api
      .get('/categories', { params: { type: 'expense' } })
      .then((res) => setCategories(res.data))
      .catch((err) => setErrors(getErrors(err)));
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/budgets', { params: period })
      .then((res) => {
        if (cancelled) return;
        setBudgets(res.data);
        setErrors([]);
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

  const changePeriod = (next) => {
    setLoading(true); // never show last month's numbers under the new month
    setPeriod(next);
  };

  const remove = async () => {
    const target = removing;
    setRemoving(null);
    try {
      await api.delete(`/budgets/${target.budget_id}`);
      setReload((n) => n + 1);
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  const available = categories.filter((c) => !budgets.some((b) => b.category_id === c.category_id));
  const limit = budgets.reduce((s, b) => s + b.monthly_limit, 0);
  const spent = budgets.reduce((s, b) => s + b.spent, 0);
  const pct = limit > 0 ? Math.round((spent / limit) * 100) : 0;

  return (
    <>
      <PageHeader title="Budgets" subtitle="A monthly limit for each kind of spending.">
        <MonthNav period={period} onChange={changePeriod} />
        <button type="button" className="btn" onClick={() => setEditing({})} disabled={loading}>
          <Icon name="plus" /> Add budget
        </button>
      </PageHeader>

      <Errors list={errors} />

      {loading ? (
        <div className="skeleton" aria-label="Loading" />
      ) : budgets.length === 0 ? (
        <div className="card empty-state">
          <Icon name="budgets" />
          <strong>No budgets for {MONTHS[period.month - 1]} yet</strong>
          <p className="muted">Add a limit and we will warn you when you get close.</p>
        </div>
      ) : (
        <>
          <section className="card overall">
            <div className="card-head">
              <div>
                <p className="muted">{limit - spent >= 0 ? 'Left to spend' : 'Over by'}</p>
                <p className="figure">{moneyWhole(Math.abs(limit - spent))}</p>
              </div>
              <p className="muted">
                {moneyWhole(spent)} spent of {moneyWhole(limit)}
              </p>
            </div>
            <Meter percent={pct} state={pct > 100 ? 'over' : pct >= 80 ? 'warn' : 'ok'} label="All budgets" />
          </section>

          <div className="grid">
            {budgets.map((b) => {
              const state = budgetState(b);
              return (
                <article className="card budget span-6" key={b.budget_id}>
                  <div className="card-head">
                    <h2>{b.category}</h2>
                    <span className={`pill ${state}`}>{STATUS[state]}</span>
                  </div>
                  <p>
                    <span className="figure">{moneyWhole(b.spent)}</span>
                    <span className="muted"> of {moneyWhole(b.monthly_limit)}</span>
                  </p>
                  <Meter percent={b.percent_used} state={state} label={b.category} />
                  <div className="budget-foot">
                    <span className="muted">
                      {b.over_budget ? `${moneyWhole(-b.remaining)} over` : `${moneyWhole(b.remaining)} left`}, {b.percent_used}% used
                    </span>
                    <div className="row-actions">
                      <button type="button" className="icon-btn" aria-label={`Edit ${b.category} budget`} onClick={() => setEditing(b)}>
                        <Icon name="edit" />
                      </button>
                      <button type="button" className="icon-btn danger" aria-label={`Delete ${b.category} budget`} onClick={() => setRemoving(b)}>
                        <Icon name="trash" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {editing && (
        <BudgetForm
          item={editing.budget_id ? editing : null}
          available={available}
          period={period}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            setReload((n) => n + 1);
          }}
        />
      )}
      {removing && (
        <Confirm title="Delete budget?" text={`The ${removing.category} limit will be removed. Your transactions stay.`} onClose={() => setRemoving(null)} onConfirm={remove} />
      )}
    </>
  );
}
