import { useEffect, useState } from 'react';
import api, { getErrors } from '../api';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import Confirm from '../components/Confirm';
import Errors from '../components/Errors';
import { moneyWhole } from '../utils/format';

const checkName = (name) => (!name ? 'Category name is required' : name.length > 60 ? 'Name must be 60 characters or less' : '');

function Column({ type, title, items, onChanged, onRemove }) {
  const [name, setName] = useState('');
  const [edit, setEdit] = useState(null); // { id, name }
  const [errors, setErrors] = useState([]);

  const run = async (value, request, after) => {
    const problem = checkName(value);
    if (problem) return setErrors([problem]);
    setErrors([]);
    try {
      await request();
      after();
      onChanged();
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  const add = (e) => {
    e.preventDefault();
    const value = name.trim();
    run(value, () => api.post('/categories', { name: value, type }), () => setName(''));
  };

  const save = (e) => {
    e.preventDefault();
    const value = edit.name.trim();
    run(value, () => api.put(`/categories/${edit.id}`, { name: value }), () => setEdit(null));
  };

  return (
    <section className="card span-6">
      <div className="card-head">
        <h2>{title}</h2>
        <span className="muted">{items.length}</span>
      </div>
      <form className="inline-form" onSubmit={add} noValidate>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder={`New ${type} category`} aria-label={`New ${type} category`} />
        <button className="btn">Add</button>
      </form>
      <Errors list={errors} />
      <ul className="rows">
        {items.map((c) => (
          <li className="row" key={c.category_id}>
            {edit?.id === c.category_id ? (
              <form className="inline-form" onSubmit={save} noValidate>
                <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} maxLength={60} aria-label="Category name" autoFocus />
                <button className="icon-btn" aria-label="Save">
                  <Icon name="check" />
                </button>
                <button type="button" className="icon-btn" aria-label="Cancel" onClick={() => setEdit(null)}>
                  <Icon name="x" />
                </button>
              </form>
            ) : (
              <>
                <div className="row-main">
                  <strong>{c.name}</strong>
                  <small>
                    {c.tx_count === 0 ? 'Not used yet' : `${c.tx_count} ${c.tx_count === 1 ? 'transaction' : 'transactions'}, ${moneyWhole(c.total)}`}
                  </small>
                </div>
                <div className="row-actions">
                  <button type="button" className="icon-btn" aria-label={`Rename ${c.name}`} onClick={() => setEdit({ id: c.category_id, name: c.name })}>
                    <Icon name="edit" />
                  </button>
                  <button type="button" className="icon-btn danger" aria-label={`Delete ${c.name}`} onClick={() => onRemove(c)}>
                    <Icon name="trash" />
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Categories() {
  const [categories, setCategories] = useState(null);
  const [errors, setErrors] = useState([]);
  const [removing, setRemoving] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    api
      .get('/categories')
      .then((res) => setCategories(res.data))
      .catch((err) => setErrors(getErrors(err)));
  }, [reload]);

  const remove = async () => {
    const target = removing;
    setRemoving(null);
    setErrors([]);
    try {
      await api.delete(`/categories/${target.category_id}`);
      setReload((n) => n + 1);
    } catch (err) {
      setErrors(getErrors(err));
    }
  };

  return (
    <>
      <PageHeader title="Categories" subtitle="The labels you sort your money into." />
      <Errors list={errors} />
      {!categories ? (
        errors.length === 0 && <div className="skeleton" aria-label="Loading" />
      ) : (
        <div className="grid align-start">
          {[
            ['expense', 'Expense categories'],
            ['income', 'Income categories'],
          ].map(([type, title]) => (
            <Column key={type} type={type} title={title} items={categories.filter((c) => c.type === type)} onChanged={() => setReload((n) => n + 1)} onRemove={setRemoving} />
          ))}
        </div>
      )}
      {removing && (
        <Confirm title="Delete category?" text={`"${removing.name}" will be removed, along with any budgets set for it.`} onClose={() => setRemoving(null)} onConfirm={remove} />
      )}
    </>
  );
}
