import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { getErrors } from '../api';
import Icon from '../components/Icon';
import Modal from '../components/Modal';
import Confirm from '../components/Confirm';
import Errors from '../components/Errors';
import { Meter } from '../components/charts';
import { compressImage } from '../utils/image';
import { moneyWhole } from '../utils/format';

function GoalForm({ goal, onClose, onSaved, onRemove }) {
  const [form, setForm] = useState({
    name: goal?.name || '',
    target: goal ? String(goal.target) : '',
    saved: goal ? String(goal.saved) : '0',
    image: goal?.image || null,
  });
  const [errors, setErrors] = useState([]);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const choosePhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const image = await compressImage(file);
      setForm((f) => ({ ...f, image }));
    } catch (err) {
      setErrors([err.message]);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    const problems = [];
    if (!form.name.trim()) problems.push('Give your goal a name');
    if (!(Number(form.target) > 0)) problems.push('Target must be greater than 0');
    if (!(Number(form.saved) >= 0)) problems.push('Saved amount cannot be negative');
    if (problems.length) return setErrors(problems);

    const payload = { name: form.name.trim(), target: Number(form.target), saved: Number(form.saved), image: form.image };
    try {
      if (goal) await api.put(`/goals/${goal.goal_id}`, payload);
      else await api.post('/goals', payload);
      onSaved();
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  return (
    <Modal title={goal ? 'Edit goal' : 'New goal'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <Errors list={errors} />
        <label className="field">
          <span>Goal name</span>
          <input name="name" maxLength={80} placeholder="Trip to Japan" value={form.name} onChange={change} autoFocus />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Target (Rs.)</span>
            <input type="number" name="target" min="0" value={form.target} onChange={change} />
          </label>
          <label className="field">
            <span>Saved so far (Rs.)</span>
            <input type="number" name="saved" min="0" value={form.saved} onChange={change} />
          </label>
        </div>
        <label className="btn btn-ghost">
          <Icon name="camera" /> {form.image ? 'Change photo' : 'Add a photo'}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={choosePhoto} />
        </label>
        <div className="modal-actions">
          {goal && (
            <button type="button" className="btn btn-ghost delete-goal" onClick={onRemove}>
              Delete
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn">{goal ? 'Save changes' : 'Add goal'}</button>
        </div>
      </form>
    </Modal>
  );
}

function Transfer({ goals, onClose, onSaved }) {
  const [id, setId] = useState(goals[0]?.goal_id || '');
  const [amount, setAmount] = useState('');
  const [errors, setErrors] = useState([]);

  const submit = async (e) => {
    e.preventDefault();
    if (!(Number(amount) > 0)) return setErrors(['Amount must be greater than 0']);
    try {
      await api.post(`/goals/${id}/add`, { amount: Number(amount) });
      onSaved();
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  return (
    <Modal title="Transfer to a goal" onClose={onClose}>
      {goals.length === 0 ? (
        <p className="muted">Create a goal first, then you can move money into it.</p>
      ) : (
        <form onSubmit={submit} noValidate>
          <Errors list={errors} />
          <label className="field">
            <span>Goal</span>
            <select value={id} onChange={(e) => setId(e.target.value)}>
              {goals.map((g) => (
                <option key={g.goal_id} value={g.goal_id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Amount (Rs.)</span>
            <input className="big-input" type="number" min="0" inputMode="decimal" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
          </label>
          <p className="muted">This tracks money set aside. Your balance does not change.</p>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button className="btn">Add to goal</button>
          </div>
        </form>
      )}
    </Modal>
  );
}

export default function Goals() {
  const [params, setParams] = useSearchParams();
  const [goals, setGoals] = useState(null);
  const [errors, setErrors] = useState([]);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [reload, setReload] = useState(0);
  const transferring = params.get('transfer') === '1';

  useEffect(() => {
    api
      .get('/goals')
      .then((res) => setGoals(res.data))
      .catch((err) => setErrors(getErrors(err)));
  }, [reload]);

  const refresh = () => setReload((n) => n + 1);

  const remove = async () => {
    const target = removing;
    setRemoving(null);
    try {
      await api.delete(`/goals/${target.goal_id}`);
      refresh();
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  return (
    <div className="medium">
      <header className="screen-head">
        <h1>Goals</h1>
        <div>
          <button type="button" className="btn btn-ghost" onClick={() => setParams({ transfer: '1' })} disabled={!goals?.length}>
            Transfer
          </button>
          <button type="button" className="icon-btn raised" onClick={() => setEditing({})} aria-label="New goal">
            <Icon name="plus" />
          </button>
        </div>
      </header>
      <Errors list={errors} />

      {!goals ? (
        errors.length === 0 && <div className="skeleton" aria-label="Loading" />
      ) : goals.length === 0 ? (
        <div className="card empty-state">
          <Icon name="target" />
          <strong>No goals yet</strong>
          <p className="muted">A trip, a laptop, an emergency fund: press + to start one.</p>
        </div>
      ) : (
        goals.map((g) => {
          const pct = Math.floor((g.saved / g.target) * 100);
          return (
            <button type="button" className="goal tilt" key={g.goal_id} onClick={() => setEditing(g)} aria-label={`Edit goal ${g.name}`}>
              <span className="goal-art">{g.image ? <img src={g.image} alt="" /> : <Icon name="target" />}</span>
              <span className="goal-body">
                <strong>{g.name}</strong>
                <small>
                  {moneyWhole(g.saved)} / {moneyWhole(g.target)}
                </small>
                <span className="goal-progress">
                  <Meter percent={pct} label={g.name} />
                  <b>{pct}%</b>
                </span>
              </span>
            </button>
          );
        })
      )}

      {editing && (
        <GoalForm
          goal={editing.goal_id ? editing : null}
          onClose={() => setEditing(null)}
          onRemove={() => {
            setRemoving(editing);
            setEditing(null);
          }}
          onSaved={() => {
            setEditing(null);
            refresh();
          }}
        />
      )}
      {transferring && goals && (
        <Transfer
          goals={goals}
          onClose={() => setParams({}, { replace: true })}
          onSaved={() => {
            setParams({}, { replace: true });
            refresh();
          }}
        />
      )}
      {removing && <Confirm title="Delete goal?" text={`"${removing.name}" and its progress will be removed.`} onClose={() => setRemoving(null)} onConfirm={remove} />}
    </div>
  );
}
